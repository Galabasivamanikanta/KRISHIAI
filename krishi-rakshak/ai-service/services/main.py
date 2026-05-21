import os
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware

from services.disease_predictor import predict_from_image_only

app = FastAPI(title="Krishi Rakshak AI Service")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/predict")
async def predict_disease(
    file: UploadFile | None = File(default=None),
    image_base64: str | None = Form(default=None),
    language: str = Form(default="en"),
):
    """Single endpoint used by krishi-rakshak backend.

    Backend uploads either:
    - multipart file field named `image` or `file` (ai-service currently expects `file`)
    - or `image_base64`

    Returns a response contract compatible with server/controllers/predictController.js.
    """
    try:
        if file is None and not image_base64:
            raise HTTPException(status_code=400, detail="Image file or image_base64 is required")

        image_bytes: bytes
        if file is not None:
            image_bytes = await file.read()
        else:
            # image_base64 expected as plain base64 without data: prefix
            import base64

            image_bytes = base64.b64decode(image_base64)

        result = await predict_from_image_only(image_bytes=image_bytes, language=language)

        # Ensure required keys exist for backend parsing.
        # Backend expects:
        # - crop_name
        # - disease_name_en
        # - confidence
        # - explanation
        # - uncertain
        # - is_healthy
        return {
            **result,
            "crop_name": result.get("crop_name"),
            "disease_name_en": result.get("disease_name_en"),
            "confidence": float(result.get("confidence", 0.0)),
            "is_healthy": bool(result.get("is_healthy", False)),
            "uncertain": bool(result.get("uncertain", False)),
            "explanation": result.get("explanation", ""),
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

