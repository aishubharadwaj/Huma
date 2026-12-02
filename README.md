# Humanly Research — AI Writing Quality Lab

Humanly Research is a full-stack writing editor focused on **meaning-preserving, style-aware editing**. It uses a multi-stage language-model workflow: source analysis, controlled rewriting, independent critique, optional revision, and deterministic integrity checks.

It is designed to improve clarity, flow, readability, tone consistency, and preservation of facts. It does **not** promise to evade AI detectors, impersonate a person, or establish authorship. AI-detector scores are not used as an optimisation target.

## Research-level engine

1. **Source analysis:** extracts purpose, audience, register, structure, claims, numbers, named entities, terminology, citations, and URLs.
2. **Controlled rewrite:** rewrites against the analysis and selected style, with strict non-invention constraints.
3. **Independent critique:** scores meaning fidelity, completeness, factual preservation, readability, and style adherence.
4. **Conditional revision:** if critique identifies material issues, a single revision pass addresses those issues.
5. **Deterministic integrity checks:** checks numeric tokens, URLs, citation markers, quoted spans, and unusual length changes. These are warnings, not proof of semantic equivalence.
6. **Optional personal style profile:** users can provide their own writing sample. The system infers high-level traits (e.g. sentence length, formality, first-person use) rather than copying phrases.

The workflow normally makes three Gemini requests and can make up to five when revision and final review are needed. This increases quality-control opportunities but also increases latency and API usage.

## Stack

- Frontend: React + Vite
- Backend: Python 3.12 + Flask
- Model provider: Google Gemini API (server-side)
- Deployment: Vercel Services (`vercel.toml`)

## Deploy the whole project to Vercel

### A. Upload to GitHub

1. Download and extract the project ZIP.
2. Open the extracted `Humanly-Research` folder.
3. Create an empty GitHub repository.
4. Upload the **contents** of `Humanly-Research` to the repository root. The root must contain `vercel.toml`, `.python-version`, `frontend/`, and `backend/`.
5. Do not upload `.env` files or API keys.

### B. Import into Vercel

1. Go to https://vercel.com/new and import the GitHub repository.
2. Keep the project root directory at `./`.
3. This project uses Vercel **Services** to deploy `frontend/` and `backend/` together. Use a current Vercel CLI/dashboard that supports Services.
4. Deploy from the repository root. For local parity, use `vercel dev` from the root after linking the project.

Vercel's current Python runtime supports Flask and Python 3.12. The root `vercel.toml` uses the Services format documented by Vercel for a frontend in `frontend/` and Python API in `backend/`.

### C. Add environment variables

In Vercel Project Settings → Environment Variables, add these variables for the deployment environments you use:

| Variable | Suggested value |
|---|---|
| `GEMINI_API_KEY` | Your Google AI Studio API key |
| `GEMINI_MODEL` | `gemini-2.5-flash` |
| `MAX_INPUT_CHARS` | `8000` |
| `MAX_STYLE_SAMPLE_CHARS` | `2500` |
| `GEMINI_TIMEOUT_SECONDS` | `45` |

Keep the key on the server. Never use a `VITE_` prefix for secrets. Redeploy after changing environment variables.

### D. Smoke test

After deployment, open:

- `/` — Humanly interface
- `/api/health` — API health and key-configuration status (does not reveal the key)
- Use a short paragraph with the Natural style, then test Academic and Professional styles.
- Check Vercel logs if an API request fails.

## Run locally (Windows PowerShell)

Requirements: Python 3.12 recommended and Node.js 22+.

### Terminal 1 — backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit backend/.env and set GEMINI_API_KEY
python app.py
```

The backend listens on `http://127.0.0.1:5000`.

### Terminal 2 — frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL, normally `http://127.0.0.1:5173`. Vite proxies `/api` to Flask.

## API contract

`POST /api/humanize`

```json
{
  "text": "Text to edit...",
  "style": "natural",
  "style_sample": "Optional sample written by the user..."
}
```

Allowed styles: `natural`, `academic`, `professional`, `conversational`.

Response includes:
- `humanized`: final revised text
- `analysis`: source profile and preserved anchors
- `quality`: five rubric scores and critique summary
- `warnings`: deterministic integrity warnings and model review notes
- `pipeline`: stages run and whether revision was required
- `model`: configured Gemini model ID

`GET /api/health` reports whether a key is configured, never the key itself.

## Tests

Backend tests do not require a Gemini key:

```powershell
cd backend
pip install -r requirements-dev.txt
python -m pytest -q
```

The tests cover validation, prompt construction, style allow-listing, and API input validation. Integration tests with the live model require your own key and may incur API charges.

## Research methodology and limitations

Read `research/ENGINE_DESIGN.md` and `research/EVALUATION_PROTOCOL.md`.

Important limitations:
- The model can still omit nuance or introduce errors. Human review is required for academic, legal, medical, financial, and other high-stakes writing.
- The deterministic checks detect some surface-level changes; they cannot prove that meaning is preserved.
- LLM self-evaluation is a heuristic, not ground truth.
- To make a defensible research claim, evaluate against a human-annotated test set with multiple raters, report inter-rater agreement, and compare against baselines.
- Never use private or unlicensed text as fine-tuning data. The included project does not fine-tune a model; it provides an extensible research pipeline.

## Security and operations

- `.env` is ignored by Git. Do not commit credentials.
- The API has input-size limits, but a public launch should add authentication, per-user rate limits, quotas, monitoring, and abuse controls.
- Model calls send submitted text (and an optional user writing sample) to Google Gemini. Do not submit confidential or sensitive text unless your data-handling requirements permit that provider.
- Check Gemini API pricing, quotas, model availability, and terms before public use.
