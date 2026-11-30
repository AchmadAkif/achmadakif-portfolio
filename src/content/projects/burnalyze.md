---
title: Burnalyze
summary: Web application that classifies skin burn degrees and affected body parts from uploaded photos and provides tailored first-aid guidance.
status: archived
year: 2025
stack:
  - React
  - Express
  - FastAPI
  - TensorFlow
  - Supabase
  - Tailwind CSS
repoUrl: https://github.com/CC25-CF199
screenshots:
  - src: ../../assets/screenshots/burnalyze.png
    alt: Burnalyze landing page showing the navigation bar and hero section for skin burn detection and classification
    caption: Burnalyze web interface for uploading or capturing burn images, viewing first-aid education, and reviewing detection history.
---

**Burnalyze** is an AI-assisted web application that analyzes photos of skin burns to classify burn severity and affected body part, then surfaces step-by-step first-aid guidance.

Built as a six-person Coding Camp capstone (`CC25-CF199`), the project paired three machine learning teammates who trained the TensorFlow/Keras models with my full-stack ownership across the [React frontend](https://github.com/AchmadAkif/burnalyze-frontend), [Express backend](https://github.com/AchmadAkif/burnalyze-backend), and [FastAPI ML wrapper](https://github.com/AchmadAkif/ml-wrapper-api). The project is archived and its free-tier backend and ML inference services are no longer hosted.

## How it works

Burnalyze splits user-facing orchestration from Python model inference across three services:

1. **Client capture and upload**: The React 19 frontend lets users upload an image or capture one with `react-webcam` and sends it as `multipart/form-data` to the Express API.
2. **Express orchestration and storage**: The Express 5 backend validates the image with Multer, forwards it to the FastAPI wrapper, enriches the predicted burn degree with structured first-aid recommendations, and—when a JWT-authenticated user is present—persists the image and record to Supabase.
3. **Dual-model FastAPI inference**: The Python wrapper resizes each image into two separate inputs (`224×224` and `128×128`), runs both `.h5` Keras models in a single `/predict` request, and returns the predicted burn degree, body part, and confidence scores.

## Key capabilities

- **Dual-model classification**: Predicts 1st-, 2nd-, or 3rd-degree burns alongside 10 body-part categories from a single uploaded photo.
- **First-aid guidance**: Maps each predicted burn degree to curated wound descriptions and immediate care instructions, paired with general burn-education pages.
- **Authenticated detection history**: Signed-in users have their uploaded images saved to Supabase Storage (served via time-limited signed URLs) and logged in `detection_histories` for later review or deletion.
- **Anonymous fallback**: Guests can run burn detection without signing in—results are returned directly in the response without persisting the image or history record.
