---
title: "Bridging Express and FastAPI for Dual-Model Burn Detection"
publishedAt: 2025-07-30
summary: How Burnalyze routes an uploaded wound photo from React through Express, Multer, and optional JWT auth into a FastAPI dual-model TensorFlow wrapper and Supabase storage.
project: burnalyze
draft: false
---

When building **Burnalyze**, our ML teammates delivered two separate Keras `.h5` models—one trained to classify burn severity and another to identify the affected body part—while the web app needed user authentication, detection history, and structured first-aid guidance.

Rather than mixing Python ML dependencies into Node.js or putting auth and database logic inside the inference server, we split the backend into two services: an **Express 5 API** ([burnalyze-backend](https://github.com/AchmadAkif/burnalyze-backend)) for request orchestration and Supabase persistence, and a thin **FastAPI wrapper** ([ml-wrapper-api](https://github.com/AchmadAkif/ml-wrapper-api)) dedicated to preprocessing and model inference.

## 1. Upload intake and optional JWT authentication

Every detection request hits `POST /predict` in Express (`src/routes/v1/detection.route.js`), which chains two middlewares before reaching the controller:

1. **Multer disk buffering (`uploadSingle`)**: Accepts a single `wound-img` multipart field, validates that both the file extension and MIME type match `jpeg`, `jpg`, or `png`, and writes the file to a local `upload/` directory.
2. **Permissive auth check (`isAuth('predict')`)**: Inspects the `Authorization` header using `passport-jwt` (`session: false`). Unlike the `/histories` routes, a missing or invalid token on `/predict` does not reject the request—it simply sets `req.isAuthenticated = false` so guests can still classify a burn without creating an account.

## 2. Forwarding the image to FastAPI

In `DetectionModel.getPrediction`, Express streams the buffered file from disk (`fs.createReadStream(uploadedImage.path)`) into a `form-data` payload and `POST`s it to `${process.env.ML_API}/predict`.

On the Python side (`app.py`), FastAPI loads both models at startup:

- `ml_model/best_model.h5` for burn degree (`1st degree burn`, `2nd degree burn`, `3rd degree burn`)
- `ml_model/body_part_modelv2.h5` for 10 body-part classes (`Perut`, `Telinga`, `Siku`, `Mata`, `Kaki`, `Tangan`, `Lutut`, `Leher`, `Hidung`, `Bahu`)

Because the two models expect different input resolutions, `/predict` decodes the uploaded bytes once with Pillow (`.convert('RGB')`), then branches into two preprocessing paths:

```python
burn_degree_image = image.resize((224, 224))
body_part_image = image.resize((128, 128))
```

Both arrays are normalized by `/ 255`, expanded with a batch dimension, and evaluated in sequence. FastAPI returns a compact JSON payload with `predicted_class_label`, `predicted_body_part`, and both confidence scores (`burn_degree_confidence` and `body_part_confidence`).

## 3. Treatment enrichment, conditional persistence, and cleanup

Once FastAPI responds, `detectionService.getMlResponse` maps `predicted_class_label` against a local `treatments` lookup table to attach `woundClass`, `burnType`, `desc`, and step-by-step `treatments`.

Back in `detectionController.predict`:

- **If `req.isAuthenticated` is true**: Express uploads the image buffer to the `wound-img-records` Supabase Storage bucket under `burns/{user_id}/{timestamp}_{uuid}{ext}` and inserts the full prediction—including both confidence scores and `image_path`—into `detection_histories`. History endpoints later generate 1-hour signed URLs for those stored images.
- **For all requests**: Express removes the temporary Multer file from local disk with `fs.unlink(uploadedImage.path)` and returns the classification and first-aid payload to the client.

Keeping the FastAPI service stateless and purely focused on image-in, prediction-out made it straightforward to iterate on the `.h5` models independently from the Express API, Supabase schema, and React frontend.
