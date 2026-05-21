"""
Train image-only crop + disease classifier (PlantVillage).

Farmer workflow after training:
  - Upload/capture ONE leaf photo
  - Model predicts class like "Tomato___Late_blight"
  - App shows crop name + disease + all diseases for that crop

Dataset folder structure (required):
  color/
    Tomato___Late_blight/
      img1.JPG
    Tomato___healthy/
    Potato___Early_blight/
    ...

Set PLANTVILLAGE_DIR env var or edit DATA_DIR below.
"""

import json
import os
from pathlib import Path

import tensorflow as tf
from tensorflow.keras.applications import EfficientNetB0
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tensorflow.keras.layers import Dense, Dropout, GlobalAveragePooling2D
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator

# ── Configure dataset path ──
DATA_DIR = os.environ.get(
    "PLANTVILLAGE_DIR",
    r"C:\Users\sivam\Downloads\archive\plantvillage dataset\color",
)
MODEL_DIR = Path(__file__).resolve().parent.parent / "models"
MODEL_PATH = MODEL_DIR / "efficientnet_plant_disease.h5"
CLASSES_PATH = MODEL_DIR / "class_indices.json"

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = int(os.environ.get("TRAIN_EPOCHS", "10"))


def build_model(num_classes):
    base = EfficientNetB0(
        weights="imagenet",
        include_top=False,
        input_shape=(*IMG_SIZE, 3),
    )
    base.trainable = False

    x = base.output
    x = GlobalAveragePooling2D()(x)
    x = Dropout(0.4)(x)
    outputs = Dense(num_classes, activation="softmax")(x)

    model = Model(inputs=base.input, outputs=outputs)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model, base


def main():
    if not os.path.isdir(DATA_DIR):
        print(f"ERROR: Dataset not found at:\n  {DATA_DIR}")
        print("Download PlantVillage dataset and set PLANTVILLAGE_DIR environment variable.")
        return

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Dataset: {DATA_DIR}")
    print(f"Output model: {MODEL_PATH}")

    datagen = ImageDataGenerator(
        rescale=1.0 / 255,
        validation_split=0.2,
        rotation_range=25,
        width_shift_range=0.15,
        height_shift_range=0.15,
        zoom_range=0.2,
        horizontal_flip=True,
        brightness_range=[0.8, 1.2],
    )

    train_gen = datagen.flow_from_directory(
        DATA_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="categorical",
        subset="training",
        shuffle=True,
    )

    val_gen = datagen.flow_from_directory(
        DATA_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode="categorical",
        subset="validation",
        shuffle=False,
    )

    # class_indices: {0: "Tomato___Late_blight", ...} for inference
    class_indices = {str(v): k for k, v in train_gen.class_indices.items()}
    with open(CLASSES_PATH, "w", encoding="utf-8") as f:
        json.dump(class_indices, f, indent=2)
    print(f"Classes: {len(class_indices)} → saved {CLASSES_PATH}")

    model, base = build_model(train_gen.num_classes)

    callbacks = [
        EarlyStopping(patience=3, restore_best_weights=True, monitor="val_accuracy"),
        ReduceLROnPlateau(patience=2, factor=0.5),
        ModelCheckpoint(str(MODEL_PATH), save_best_only=True, monitor="val_accuracy"),
    ]

    print("Phase 1: train top layers (frozen EfficientNet)...")
    history = model.fit(
        train_gen,
        epochs=EPOCHS,
        validation_data=val_gen,
        callbacks=callbacks,
    )

    print("Phase 2: fine-tune last 30 layers...")
    base.trainable = True
    for layer in base.layers[:-30]:
        layer.trainable = False
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(
        train_gen,
        epochs=max(3, EPOCHS // 2),
        validation_data=val_gen,
        callbacks=callbacks,
    )

    model.save(MODEL_PATH)
    acc = max(history.history.get("val_accuracy", [0]))
    print(f"\nDone! Model saved: {MODEL_PATH}")
    print(f"Best validation accuracy: {acc * 100:.1f}%")
    print("Restart AI service — /health should show mock_mode: false")


if __name__ == "__main__":
    main()
