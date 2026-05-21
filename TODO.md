# TODO
- [x] Implement 2-step "next step" wizard in `krishi-rakshak/client/src/pages/PredictionPage.jsx`
  - [x] Step 1: cropType + predictedDisease selector
  - [x] Step 2: symptoms + confidence + imageUrl
  - [x] Add Next/Back buttons; Next disabled until Step 1 required fields are selected
  - [x] Final submit only on Step 2; keep API payload + save logic unchanged
- [x] Run client/server and manually verify prediction creation + saved predictions list
