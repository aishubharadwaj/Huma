# Humanly — AI Writing Editor

A full-stack AI writing editor built with React + Vite and Python Flask. It revises text for clarity, naturalness, readability, and a selected tone while aiming to preserve the original meaning and facts. It does not promise to bypass AI detectors.

## Features
- Natural, academic, professional, and conversational writing styles
- Google Gemini API integration; the API key stays server-side
- Original/output comparison, word and character counts
- Copy output, download `.txt`, clear/reset
- Backend health check and basic output-quality warnings
- Responsive interface

## Deploy the complete project to Vercel

This repository uses **Vercel Services**: `frontend/` is the Vite web service and `backend/` is the Python Flask API service. The root `vercel.toml` routes `/api/*` requests to Flask and all other requests to the frontend. Both services share one Vercel deployment URL.

### 1. Upload to GitHub
1. Download and extract this ZIP.
2. Open the extracted `AI-Humanizer` folder.
3. Create a new empty GitHub repository.
4. Upload the **contents** of the `AI-Humanizer` folder to the repository root. The root should contain `vercel.toml`, `README.md`, `frontend/`, and `backend/`.
5. Do not create or upload a `.env` file. Never commit your Gemini API key.

### 2. Import into Vercel
1. Go to https://vercel.com/new and import the GitHub repository.
2. Keep **Root Directory** as `./` (the repository root).
3. Set **Framework Preset** to **Services** in Vercel's Build and Deployment settings if it is not selected automatically. The `services` section in `vercel.toml` defines the two services.
4. Deploy the project.

Vercel Services may be marked Beta in the dashboard. The project uses this feature to deploy the frontend and Python API together.

### 3. Add the Gemini API key
In Vercel, open **Project Settings → Environment Variables** and add:

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | Your Google AI Studio API key |
| `GEMINI_MODEL` | `gemini-2.5-flash` |
| `MAX_INPUT_CHARS` | `12000` |
| `FLASK_DEBUG` | `false` |

Make these variables available to the deployment environments you use (Production, Preview, and/or Development). The backend reads them at runtime. Do not add the Gemini key to frontend code or a `VITE_` variable. Redeploy after changing environment variables.

### 4. Verify the live application
- Visit `/api/health`. It should return JSON with `"status": "ok"` and `"api_key_configured": true`.
- Paste a short sample into Humanly and test each writing style.
- If something fails, inspect the deployment and API service logs in Vercel.

## Run locally
Requirements: Python 3.10+ and Node.js 20+ (Node 22 recommended).

### Backend terminal — Windows PowerShell
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit backend/.env and add GEMINI_API_KEY
python app.py
```

### Frontend terminal
```powershell
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:5173`. Vite proxies `/api` requests to Flask at `http://127.0.0.1:5000`.

## API
- `GET /api/health` — backend status and whether the Gemini key is configured
- `POST /api/humanize` — JSON body: `{ "text": "...", "style": "natural" }`

Allowed styles: `natural`, `academic`, `professional`, `conversational`.

## Security and production notes
- Never commit `.env` or expose the Gemini key in frontend code.
- Add authentication, rate limiting, usage quotas, and abuse controls before opening the endpoint to the public.
- Review generated text for factual accuracy, meaning, and citation integrity.
- Gemini API usage may incur charges or be subject to provider quotas.

## Project structure
```text
AI-Humanizer/
├── vercel.toml
├── .vercelignore
├── README.md
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
└── backend/
    ├── app.py
    ├── humanizer.py
    ├── prompts.py
    ├── validator.py
    ├── requirements.txt
    └── .env.example
```
