# Krishi Rakshak — Build Status

## Completed
- [x] Monorepo structure (client / server / ai-service)
- [x] MongoDB models + seed (20 crops, 100 diseases, 60 pesticides)
- [x] Express API with `/api/sync/all`, `/api/predict`, auth, voice routes
- [x] FastAPI AI service with mock classifier + Gemini RAG fallback
- [x] React PWA: Home, Diagnose, Result, CropLibrary, History
- [x] Components: CameraCapture, DiseaseResultCard, PesticideCard, VoiceButton, OfflineBanner
- [x] Hooks: useVoice, useCamera, useOffline
- [x] Offline: Dexie IndexedDB + TF.js heuristic fallback
- [x] i18n: en, te, hi, mr, kn
- [x] Premium farmer-friendly UI (64px buttons, green/yellow/red palette, 18px+ text)
- [x] Docker Compose + Dockerfiles
- [x] Client production build verified

## Optional next steps
- [ ] Train & deploy `efficientnet_plant_disease.h5` for real ML inference
- [ ] Add TF.js model files under `client/public/model/`
- [ ] OTP-based farmer registration (currently password auth)
