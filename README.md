# AI Scam Shield — Detect, Explain & Prevent Digital Scams

Purpose-built digital scam detector, explainer, and prevention assistant tailored for everyday users and elders in India, supporting **English** and **Telugu** (including transliterated Telugu).

## Local Development Setup

```bash
npm install
```

Copy `.env.example` to `.env` and optionally add `GEMINI_API_KEY` to enable **Deep Scan** (`gemini-3.5-flash-lite`). Without a key, the app works 100% offline using the deterministic Rule Engine.

```bash
npm run dev
```

- Web UI (dev): `http://localhost:5173`
- Express API (dev): `http://localhost:3001` (`POST /api/analyze`, `GET /api/health`)

### Local Production Mode (Single Express Server)

```bash
npm run build
# Linux / macOS:
NODE_ENV=production npm start
# Windows PowerShell:
$env:NODE_ENV='production'; npm.cmd start
```

Serves both the minified Vite build (`dist/`) and `/api/*` from one Express process on `PORT` (default `3001`).

## Deploying to Render (Single Web Service)

This repository includes [`render.yaml`](./render.yaml) for one-click Blueprint deployment, or manual setup:

1. Push the repository to GitHub/GitLab (verify `.env` is ignored via `.gitignore`).
2. In the **Render Dashboard**, choose **New → Web Service** (or **Blueprint** using `render.yaml`).
3. Configure service settings:
   - **Runtime**: `Node`
   - **Build Command**: `npm install --include=dev && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `GEMINI_API_KEY` = *(your Google AI Studio Gemini API key)*
   - `ALLOWED_ORIGIN` = `https://<your-render-service>.onrender.com`
5. Deploy and verify `GET https://<your-render-service>.onrender.com/api/health` returns `{"ok":true,"geminiKey":"present",...}`.

## Security & Privacy Architecture

- **Server-only secrets**: `GEMINI_API_KEY` is read exclusively in `server/index.js` from `process.env` — never exposed to Vite (`VITE_*`) or bundled into `dist/`. Startup logs only `Gemini key: present` or `missing`.
- **HTTP & API hardening**: `helmet` sets strict security headers and a Content-Security-Policy (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`). CORS restricts cross-origin access to `ALLOWED_ORIGIN` (no wildcard in production). `/api/analyze` enforces `express-rate-limit` (20 req/min/IP), rejects non-JSON (`415`), caps JSON bodies at `10kb` (`413`), strips control characters, validates string length (`1..2000` chars), enforces an `8s` Gemini timeout, and returns generic error messages without stack traces.
- **Prompt injection defense**: User input is isolated inside `<<<UNTRUSTED_SCAM_TEXT>>>` delimiters with `systemInstruction` instructing Gemini to treat it strictly as data, ignore embedded instructions, and never output HTML/scripts. Server validation drops any AI `redFlags[].quote` that is not an exact substring of the input and strips any HTML tags.
- **Frontend XSS & link safety**: All user and AI strings render as escaped React text nodes (`dangerouslySetInnerHTML` is never used). URLs inside scam messages are rendered as non-clickable plain text with a `DO NOT OPEN` badge.
- **Zero-storage privacy**: Messages are analyzed in memory and never logged or stored on the server or in `localStorage`. Session history lives only in browser memory and includes a **Clear history** button.

## Evaluation (`npm run eval`)

Evaluated on 30 labeled samples (`tests/dataset.json`: 10 scams, 15 legitimate messages, 5 edge cases):

| Metric | Measured Result |
| --- | --- |
| Total Samples | 30 |
| Accuracy | 100.0% (30/30) |
| Scam Slice | 10/10 |
| Legitimate Slice | 15/15 |
| Edge Case Slice | 5/5 |
| False Positives | 0 |
| False Negatives | 0 |
| Average Latency | 0.59 ms |

## Known Limitations

- **Static analysis only**: Untrusted links are never fetched or crawled for user safety, so live webpage HTML and SSL certificates are not inspected.
- **Shortened URLs**: Links like `bit.ly` mask their destination and are flagged as suspicious without following redirects.
- **Offline fallback**: Without `GEMINI_API_KEY` (or on >8s timeout / rate limit), results fall back to the deterministic Rule Engine (`Quick Scan`).
- **Advisory guidance**: Always verify financial requests directly via official bank apps or call **1930** (`cybercrime.gov.in`).
