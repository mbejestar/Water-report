
# Water Reporting — Phone PWA

A lightweight mobile-friendly web app you can "Add to Home Screen".
It posts to your FastAPI backend `/submit` running at http://127.0.0.1:8000 (change in `app.js` if needed).

## Run (static)
Use any static server (e.g., Python):
```bash
cd water-reporting-pwa
python -m http.server 5173
```
Open http://127.0.0.1:5173

## Backend
Run your FastAPI app separately:
```bash
uvicorn main:app --reload
```
