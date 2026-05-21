import os
import json
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator

# Configuration
DATA_DIR = r"C:\Users\sivam\Downloads\archive\plantvillage dataset\color"
MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
MODEL_PATH = os.path.join(MODEL_DIR, "plant_disease_model.h5")
CLASSES_PATH = os.path.join(MODEL_DIR, "class_indices.json")

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 5

def main():
    print(f"Loading data from: {DATA_DIR}")
    
    # Ensure model directory exists
    os.makedirs(MODEL_DIR, exist_ok=True)

    # Data Augmentation & Generators
    datagen = ImageDataGenerator(
        rescale=1./255,
        validation_split=0.2, # 80% train, 20% validation
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        zoom_range=0.2,
        horizontal_flip=True
    )

    train_generator = datagen.flow_from_directory(
        DATA_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='training'
    )

    val_generator = datagen.flow_from_directory(
        DATA_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='validation'
    )

    # Save class indices for inference
    class_indices = {v: k for k, v in train_generator.class_indices.items()}
    with open(CLASSES_PATH, 'w') as f:
        json.dump(class_indices, f, indent=4)
    print(f"Saved class indices to: {CLASSES_PATH}")
    print(f"Number of classes: {len(class_indices)}")

    # Model Building (Transfer Learning with MobileNetV2)
    base_model = MobileNetV2(
        weights='imagenet',
        include_top=False,
        input_shape=(224, 224, 3)
    )
    
    # Freeze the base model
    base_model.trainable = False

    x = base_model.output
    x = GlobalAveragePooling2D()(x)
    x = Dropout(0.5)(x)
    predictions = Dense(train_generator.num_classes, activation='softmax')(x)

    model = Model(inputs=base_model.input, outputs=predictions)

    # Compile the model
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    # Train the model
    print("Starting training...")
    history = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=val_generator
    )

    # Save the model
    model.save(MODEL_PATH)
    print(f"Model saved successfully to: {MODEL_PATH}")
    
    # Print final accuracy
    val_acc = history.history['val_accuracy'][-1]
    print(f"Training Complete! Final Validation Accuracy: {val_acc*100:.2f}%")

if __name__ == "__main__":
    main()
