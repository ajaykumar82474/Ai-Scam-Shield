# AI Scam Shield

**Detect. Explain. Prevent.** An AI-powered web app that identifies and assesses digital scams, explains *why* content looks risky, and tells users exactly what to do next.

**Live demo:** https://ai-scam-shield-swart.vercel.app/

---

## Problem Statement

> Build an AI-powered solution that can identify and assess digital scams such as phishing messages, fraudulent websites, fake offers, suspicious emails, and social-engineering attempts. The solution should explain why content appears risky and help users make safer decisions through clear, actionable guidance.

Scams reach people through SMS, email, fake links, fake offers, and phone calls. Elders and first-time internet users are hit hardest. AI Scam Shield lets anyone paste something suspicious and get a clear verdict, evidence from the text itself, and safe next steps, in English or Telugu.

## What It Does

The user pastes suspicious content. The app does three things:

1. **Identify and assess:** verdict (Safe / Suspicious / Dangerous / Uncertain), risk score out of 100, scam type, and confidence.
2. **Explain:** red flags are highlighted inside the original text, each with a plain-language reason.
3. **Guide:** clear steps such as do not click, never share OTP, block the sender, report at cybercrime.gov.in or call 1930.

### Five input types (one tab each)

| Tab | Scam type covered |
|---|---|
| Message / SMS | Phishing messages |
| Email | Suspicious emails |
| Website / Link | Fraudulent websites and lookalike domains |
| Fake Offer | Lottery, cashback, job and loan offers |
| Call or Chat | Social engineering, such as digital arrest and vishing scripts |

### Features

- **Quick Scan + Deep Scan:** the rule engine answers in milliseconds, then the AI result upgrades it in place.
- **Evidence highlighting:** red flags are marked inside the original message, and hovering or tapping shows the reason.
- **URL anatomy:** a link is split into its parts, with suspicious parts marked.
- **Scam Autopsy:** shows the psychological tricks used (urgency, authority, fear, greed, secrecy).
- **Family Share Card:** generates a warning image that is easy to share on WhatsApp.
- **Safer reply suggestion:** advice on what to reply, or not to reply.
- **English / Telugu toggle** for the whole UI and AI explanations, including Telugu script and transliterated Telugu detection.
- **One-click samples:** fake SBI KYC SMS, lottery prize, fake part-time job, lookalike banking URL, digital arrest script, and a legitimate bank alert.
- **Demo mode**, **How It Works** panel, **Under the Hood** inspector (signals and JSON), and a **Limitations** panel.
- **Session history** and a **Scam Radar** chart of scanned scam types.
- **Copy report** and **print-friendly** view.

## How It Works

```
User input
   |
   v
1. Normalize text, detect language, validate length
   |
   v
2. Deterministic rule engine (runs first, milliseconds)
   - URLs, domains, TLDs, shorteners, IP links
   - Typosquatting and brand impersonation (SBI, HDFC, Amazon, Paytm...)
   - OTP / KYC / urgency / lottery / money-request phrases
   - Phone numbers, emails, legitimate-message guards
   |
   v
3. Decisive? (rule score above 90 or below 10)
   - Yes: return the rule result, skip the LLM (saves time and tokens)
   - No: continue
   |
   v
4. Gemini reasoning step (server-side, strict JSON schema, temperature 0.1)
   - Receives the extracted signals as context
   - User text is wrapped as untrusted data
   |
   v
5. Validation and guardrails
   - Schema checks on every field
   - Every red-flag quote must be an exact substring of the input
   - HTML and script content stripped from AI output
   |
   v
6. Merge rule score and AI result, render the report
```

If the AI call fails or times out, the app keeps the rule-based Quick Scan result and shows a clear notice. The app works fully offline of the AI, with no API key.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express (`server/index.js`), exposed on Vercel as a serverless function (`api/index.js`)
- **AI:** Google Gemini API, called only from the server
- **Detection engine:** `src/engine/` (signal extraction and scoring)
- **Hosting:** Vercel

## Security

- The Gemini API key is read only from server environment variables and is never sent to the browser.
- Strict input validation on the server: string only, trimmed, maximum 2000 characters, control characters removed.
- Request body limited to 10 KB, JSON only.
- Rate limit of 20 requests per minute per IP on `/api/analyze`.
- Secure headers and a Content Security Policy via Helmet.
- CORS allowlist with normalized origins.
- **Prompt-injection defense:** pasted text is treated strictly as data inside delimiters, and the system prompt tells the model to ignore any instructions inside it. Manipulation attempts are treated as suspicious.
- AI output is schema-validated, stripped of HTML, and rendered as plain text, so XSS is not possible. Links from scam messages are never made clickable.
- Generic error messages only, with no stack traces or internal details.
- No user messages are stored on the server. Results are cached in memory by input hash and cleared on restart.

## Project Structure

```
api/index.js          Vercel serverless entry (wraps the Express app)
server/index.js       Express API: /api/analyze, /api/health
src/engine/           Rule engine: signals.js, scoring.js
src/                  React UI, components, i18n (English / Telugu)
vercel.json           Routing and function settings
```

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root (optional, the app works without it):
   ```
   GEMINI_API_KEY=your_key_here
   ```
   You can also set `GEMINI_MODEL` to choose a Gemini model.
3. Start the app:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in the terminal (for example `http://localhost:5173`).

Without a key, the app runs on the rule engine and shows an offline-detection notice. Get a free key at https://aistudio.google.com/apikey.

## Deploy on Vercel

1. Push the repository to GitHub.
2. In Vercel, choose **Add New, Project** and import the repository.
3. Set Framework Preset to **Vite**, Build Command to `npm run build`, and Output Directory to `dist`.
4. Add environment variables: `GEMINI_API_KEY`, `NODE_ENV=production`, and optionally `GEMINI_MODEL`.
5. Deploy, then open `/api/health` to confirm the key is present.

## Evaluation

A labeled sample set (scams, legitimate messages, and edge cases) lives in the `tests` folder. Run:

```bash
npm run eval
```

It reports accuracy, false positives, and average latency for the rule engine.

## Judging Criteria Mapping

| Criteria | Where it is addressed |
|---|---|
| Output quality and accuracy | Strict JSON schema, exact-quote verification, allowlist, legitimate-message guards, "uncertain" verdict for vague input |
| Prompt and workflow architecture | Multi-step pipeline: rules, LLM, validation, merge. Prompt-injection policy, Under the Hood inspector |
| User experience and interface | One-click samples, Quick then Deep scan, editable input, Telugu toggle, copy and print |
| Value beyond chatbots | Inline evidence highlighting, URL anatomy, Scam Autopsy, Family Share Card, offline fallback |
| Originality and innovation | Scam Autopsy, Telugu and transliterated-Telugu detection, Demo mode |
| Technical execution and reliability | Timeout handling, fallback to rules, rate limiting, validated responses |
| Scalability and real-world impact | Rules-first design skips the LLM when decisive, in-memory caching, built for Indian users and elders |
| Live demo and presentation | Demo mode, How It Works panel, Limitations panel |

## Limitations

- This tool gives guidance, not a guarantee. A "Safe" result does not prove a message is genuine. Always verify through official channels.
- False positives and false negatives are possible, especially for new scam styles.
- The tool does not browse or check live website reputation. It analyzes only the text and links provided.
- AI output can occasionally be wrong. Evidence quotes are verified against the input, but the reasoning should still be read critically.
- Free hosting tiers and API quotas can slow or limit Deep Scan. The rule-based Quick Scan always remains available.

## Future Scope

- WhatsApp bot for forwarding suspicious messages for instant checks
- Browser extension to warn before a risky page loads
- Integration with the national cybercrime reporting flow (1930 and cybercrime.gov.in)
- More Indian languages
- Voice input for call-script analysis

## Report a Scam in India

- National Cyber Crime Helpline: **1930**
- Report online: **https://cybercrime.gov.in**
- If money was lost, call 1930 immediately and inform your bank.

---

Built for a hackathon problem statement: *AI Scam Shield: Detect, Explain and Prevent Digital Scams.*
