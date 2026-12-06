import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Terminal } from 'lucide-react';

export function UnderTheHood({ result, label }) {
  const [open, setOpen] = useState(false);
  if (!result) return null;

  const payload = {
    verdict: result.verdict,
    score: result.score,
    scanMode: result.scanMode,
    scamType: result.scamType,
    confidence: result.confidence,
    detectedLanguage: result.signals?.language,
    latencyMs: result.signals?.latencyMs,
    matchedPhrases: result.signals?.matchedPhrases,
    matchedLegitimateGuards: result.signals?.matchedGuards,
    extractedUrls: result.signals?.urls,
    extractedEmails: result.signals?.emails,
    extractedPhones: result.signals?.phones,
    verifiedRedFlags: result.redFlags,
  };

  return (
    <section className="bg-[var(--surface)] hairline no-print">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-[#F7F6F2] cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 font-mono-score text-xs uppercase tracking-wider text-[var(--ink)]">
          <Terminal className="w-4 h-4" />
          {label}
        </span>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {open && (
        <div className="p-5 hairline-t bg-[#141413] text-[#F7F6F2] overflow-x-auto">
          <pre className="font-mono-score text-xs leading-relaxed whitespace-pre-wrap break-all">
            {JSON.stringify(payload, null, 2)}
          </pre>
        </div>
      )}
    </section>
  );
}

export function HowItWorksPanel({ uiLang = 'en', onClose }) {
  const steps =
    uiLang === 'te'
      ? [
          ['01. టెక్స్ట్ & భాషా గుర్తింపు', 'ఇన్‌పుట్‌ను శుభ్రపరచి ఇంగ్లీష్, తెలుగు లేదా ట్రాన్స్‌లిటరేటెడ్ తెలుగును గుర్తిస్తుంది.'],
          ['02. సిగ్నల్ ఎక్స్‌ట్రాక్షన్ (<100ms)', 'URLలు, IP లింకులు, షార్టనర్లు, టైపోస్క్వాటింగ్ బ్రాండ్లు, OTP/KYC పదాలు మరియు ఫోన్ నంబర్లను వెలికితీస్తుంది.'],
          ['03. సేఫ్ అలోలిస్ట్ & నెగేషన్ గార్డ్', 'sbi.co.in, gov.in వంటి అధికారిక డొమైన్లు మరియు "OTP ఎవరికీ చెప్పకండి" హెచ్చరికలను సురక్షితంగా గుర్తిస్తుంది.'],
          ['04. Gemini Flash డీప్ స్కాన్', 'నియమాలు అస్పష్టంగా (10–90) ఉన్నప్పుడు మాత్రమే తక్కువ ఉష్ణోగ్రత (0.1) తో స్ట్రక్చర్డ్ JSON విశ్లేషణ చేస్తుంది.'],
          ['05. కోట్ ధృవీకరణ & మార్గదర్శనం', 'AI చూపిన ప్రతి కోట్ అసలు మెసేజ్‌లో ఉందో లేదో తనిఖీ చేసి, 1930 / cybercrime.gov.in సూచనలు ఇస్తుంది.'],
        ]
      : [
          ['01. Normalize & Language Detection', 'Cleans zero-width characters, trims to 2,000 chars, and detects English, Telugu script, or transliterated Telugu.'],
          ['02. Deterministic Signal Extraction (<100ms)', 'Extracts URLs, raw IPs, shorteners, typosquatting vs SBI/HDFC/Amazon/Paytm, free email senders, phone numbers, and OTP/KYC/urgency triggers.'],
          ['03. Allowlist & Negation Guards', 'Official domains (sbi.co.in, hdfcbank.com, gov.in) and defensive warnings ("Never share OTP") reduce false positives.'],
          ['04. Gemini Flash Reasoning (with 8s Fallback)', 'Skips LLM if rule score >90 or <10, caches by input hash, and runs structured JSON reasoning (temp 0.1) when needed.'],
          ['05. Exact-Quote Verification & Action Plan', 'Drops any AI quote that is not an exact substring of the input, blends rule + AI scores, and outputs 1930 / cybercrime.gov.in steps.'],
        ];

  return (
    <section className="bg-[var(--surface)] hairline p-5 space-y-4 no-print">
      <div className="flex items-center justify-between gap-2 pb-2 hairline-b">
        <h3 className="font-serif-editorial text-xl font-semibold">
          {uiLang === 'te' ? 'సిస్టమ్ పనిచేసే విధానం (పైప్‌లైన్)' : 'How AI Scam Shield Works (5-Stage Pipeline)'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="font-mono-score text-xs px-2.5 py-1 hairline hover:border-[#141413] cursor-pointer"
        >
          CLOSE
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {steps.map(([head, body]) => (
          <div key={head} className="bg-[var(--bg)] hairline p-3.5 space-y-1.5">
            <p className="font-mono-score text-xs font-semibold text-[#D9381E]">{head}</p>
            <p className="text-xs leading-relaxed text-[var(--ink)]">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LimitationsPanel({ uiLang = 'en', onClose }) {
  const items =
    uiLang === 'te'
      ? [
          'ఈ యాప్ భద్రత కోసం అనుమానాస్పద వెబ్‌సైట్‌లను నేరుగా ఓపెన్ చేయదు — టెక్స్ట్ మరియు లింక్ నిర్మాణాన్ని మాత్రమే తనిఖీ చేస్తుంది.',
          'bit.ly వంటి షార్ట్ లింకులు అసలు వెబ్‌సైట్‌ను దాస్తాయి; కాబట్టి వాటిని స్వయంచాలకంగా అనుమానాస్పదంగా చూపుతుంది.',
          'కొత్తగా సృష్టించిన డొమైన్లు లేదా పూర్తిగా కొత్త మోసాలపై AI మరియు నియమాల స్కోర్ అంచనా మాత్రమే ఇస్తాయి.',
          'బ్యాంక్ ఖాతా లేదా డబ్బుకు సంబంధించిన ఏ సందేశాన్నైనా మీ అధికారిక బ్యాంక్ యాప్ లేదా 1930 ద్వారా తప్పనిసరిగా నిర్ధారించుకోండి.',
        ]
      : [
          'Static analysis only: For user safety, the tool never fetches or crawls untrusted URLs, so it cannot inspect live webpage HTML or SSL certificates.',
          'Shortened links (bit.ly, tinyurl.com) mask destinations and are flagged as suspicious by default without expanding redirects.',
          'AI Deep Scan requires a server-side GEMINI_API_KEY and network access; without it, the app falls back to the offline deterministic Rule Engine.',
          'Novel scams without known phrases or URLs may return "Uncertain" — always verify directly via official apps or call 1930 before sending money or OTPs.',
        ];

  return (
    <section className="bg-[var(--surface)] hairline p-5 space-y-3 no-print">
      <div className="flex items-center justify-between gap-2 pb-2 hairline-b">
        <h3 className="font-serif-editorial text-xl font-semibold">
          {uiLang === 'te' ? 'పరిమితులు & నిజాయితీ' : 'Limitations & Honest Scope'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="font-mono-score text-xs px-2.5 py-1 hairline hover:border-[#141413] cursor-pointer"
        >
          CLOSE
        </button>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {items.map((item, idx) => (
          <li key={idx} className="bg-[var(--bg)] hairline p-3 text-sm text-[var(--ink)]">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
