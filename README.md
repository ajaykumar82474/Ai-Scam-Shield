# AI Scam Shield — Detect, Explain & Prevent Digital Scams

**Live Demo:** https://ai-scam-shield-91pv.onrender.com/

## Problem Statement

Everyday users and elders in India are increasingly targeted by digital scams—phishing SMS/KYC alerts, spoofed banking websites, fake job/lottery offers, malicious emails, and "digital arrest" vishing calls. **AI Scam Shield** lets anyone paste suspicious content and immediately receive a clear **risk verdict & score**, **evidence-backed explanations** grounded in the exact text, and **actionable safety guidance** in **English** and **Telugu** (including transliterated Telugu).

---

## Features (Mapped to the 8 Judging Criteria)

| # | Judging Criterion | How AI Scam Shield Delivers |
| --- | --- | --- |
| 01 | **Output Quality & Accuracy (25%)** | Hybrid deterministic Rule Engine + Gemini Flash (`responseSchema`, `temp: 0.1`); official domain allowlist (`sbi.co.in`, `hdfcbank.com`, `gov.in`) and "Never share OTP" guards prevent false positives; exact-substring verification drops hallucinated quotes. |
| 02 | **Prompt & Workflow Architecture (20%)** | 5-stage pipeline: text normalization & language detection → deterministic signal extraction → decisive-score short-circuit (`>90` or `<10`) → delimiter-fenced Gemini Flash reasoning → exact-quote validation & score blending. |
| 03 | **User Experience & Interface (15%)** | Zero-blank-page UI with 5 scam-type tabs (SMS, Email, Website/Link, Fake Offer, Call/Chat), 6 one-click samples, bilingual English/Telugu toggle, tap/hover evidence highlights, and copy/print report export. |
| 04 | **Value Beyond Standard Chatbots (15%)** | Visual **Link Anatomy** breakdown (protocol / subdomain / domain / TLD), **Scam Autopsy** (urgency, authority, fear, greed, secrecy), **Safe Reply** generator, and India-specific **1930 / cybercrime.gov.in** emergency steps. |
| 05 | **Originality & Innovation (10%)** | Transliterated Telugu + Telugu Unicode rules, downloadable `<canvas>` **Family Share Card** for WhatsApp alerts, and a live **Scam Radar** session distribution chart. |
| 06 | **Technical Execution & Reliability (5%)** | Sub-millisecond offline Quick Scan upgrades in place to AI Deep Scan, `8s` timeout fallback, works 100% without an API key, and mobile-first responsive layout. |
| 07 | **Scalability & Real-World Impact (5%)** | Tailored for Indian users & elders, `2000`-char input cap, SHA-256 response caching, and LLM skipping on decisive rule scores to minimize token usage. |
| 08 | **Live Demo & Presentation (5%)** | One-click **Run Demo (3)** walkthrough with captions, **How It Works** pipeline view, **Under the Hood** signals/JSON inspector, and **Limitations** panel. |

---

## Architecture Overview

1. **Normalize & Detect Language** ([`src/engine/signals.js`](src/engine/signals.js)): Strips invisible/control characters and detects English, Telugu Unicode, or transliterated Telugu.
2. **Deterministic Signal Extraction**: Extracts URLs, raw IPs, shorteners, homoglyph typosquatting (`SBI`, `HDFC`, `Amazon`, `Paytm`, `UIDAI`, `IRCTC`, etc.), free email senders, personal mobile numbers posing as support, and scam triggers.
3. **Allowlist & Negation Guards**: Lowers risk for verified official domains and legitimate "Never share OTP" transaction alerts.
4. **Express + Gemini Flash Proxy** ([`server/index.js`](server/index.js)): Runs `gemini-3.5-flash-lite` on non-decisive cases (`score 10–90`) with SHA-256 caching and an `8s` fallback.
5. **Exact-Quote Validation & Guidance** ([`src/engine/scoring.js`](src/engine/scoring.js)): Drops any AI `redFlags[].quote` that is not an exact substring of the input and generates localized guidance.

---

## Setup & Deployment

### Local Development
```bash
npm install
cp .env.example .env   # optional: add GEMINI_API_KEY for Deep Scan
npm run dev            # Vite (:5173) + Express API (:3001)
```

### Render Deployment (Single Web Service)
Configured via [`render.yaml`](render.yaml) (Node `>=20.19.0`):
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** `NODE_ENV=production`, `GEMINI_API_KEY`, `ALLOWED_ORIGIN=https://ai-scam-shield-91pv.onrender.com`

---

## Security & Privacy Measures

- **Server-only secrets**: `GEMINI_API_KEY` is read strictly from `process.env` in `server/index.js` (never exposed to Vite or `dist/`); startup logs only `present` or `missing`.
- **API & HTTP hardening**: `helmet` security headers and Content-Security-Policy (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), strict `ALLOWED_ORIGIN` CORS, `express-rate-limit` (`20 req/min/IP`), `10kb` JSON body cap, `415` non-JSON rejection, and generic errors without stack traces.
- **Prompt injection defense**: User text is isolated in `<<<UNTRUSTED_SCAM_TEXT>>>` delimiters under `systemInstruction` policy plus deterministic probe detection.
- **Frontend XSS & link safety**: Zero `dangerouslySetInnerHTML`, scam URLs rendered as non-clickable text with a `DO NOT OPEN` badge, and HTML stripping on AI outputs.
- **Zero-storage privacy**: Messages are never logged on the server or saved in `localStorage`; session history stays in memory with a **Clear history** button.

---

## Evaluation (`npm run eval`)

Tested on 30 labeled samples ([`tests/dataset.json`](tests/dataset.json): 10 scams, 15 legitimate messages, 5 edge cases):

| Metric | Measured Result |
| --- | --- |
| Total Samples | 30 |
| Accuracy | 100.0% (30/30) |
| Scam / Legitimate / Edge | 10/10 · 15/15 · 5/5 |
| False Positives / Negatives | 0 / 0 |
| Average Rule Engine Latency | 0.63 ms |

---

## Known Limitations

- **Static analysis only**: Untrusted links are never fetched or crawled for user safety, so live webpage HTML and SSL certificates are not inspected.
- **Shortened URLs**: Links like `bit.ly` mask their destination and are flagged as suspicious without expanding redirects.
- **Offline fallback**: Without `GEMINI_API_KEY` (or on `>8s` timeout / rate limit), results rely on the deterministic Rule Engine (`Quick Scan`).
- **Advisory guidance**: Always verify financial requests directly via official apps or call **1930** (`cybercrime.gov.in`).

---

## Future Scope

- **WhatsApp Bot**: Forward suspicious messages, screenshots, or voice notes directly to an official WhatsApp number for instant English/Telugu risk checks.
- **Browser Extension**: Real-time link inspection and pre-click lookalike-domain warnings inside Chrome/Edge before users open phishing pages.
- **1930 Helpline Integration**: One-tap pre-filled scam incident packet (extracted URLs, sender IDs, phone numbers, and evidence summary) ready for faster reporting to `cybercrime.gov.in` / **1930**.
