import React, { useEffect, useRef, useState } from 'react';
import { Shield, Languages, Play, Square, Info, AlertCircle } from 'lucide-react';
import { SCAM_CATEGORIES } from './engine/constants.js';
import { runRuleEngine } from './engine/signals.js';
import { buildFinalResult } from './engine/scoring.js';
import { SAMPLE_SCAMS } from './data/samples.js';
import { UI_COPY } from './i18n/translations.js';
import ResultView from './components/ResultView.jsx';
import SessionRadar from './components/SessionRadar.jsx';
import { HowItWorksPanel, LimitationsPanel } from './components/InfoPanels.jsx';

const DEMO_SEQUENCE = [
  {
    sampleId: 'sbi-kyc',
    captionEn: 'Demo 1/3: Bank KYC phishing SMS — catches urgency, fake .xyz domain, and personal mobile number.',
    captionTe: 'డెమో 1/3: బ్యాంక్ KYC ఫిషింగ్ SMS — నకిలీ .xyz డొమైన్ మరియు వ్యక్తిగత నంబర్‌ను గుర్తిస్తుంది.',
  },
  {
    sampleId: 'lookalike-url',
    captionEn: 'Demo 2/3: Lookalike URL — splits protocol/subdomain/domain/TLD and spots "amaz0n" typosquatting.',
    captionTe: 'డెమో 2/3: నకిలీ లింక్ — డొమైన్‌ను విడదీసి "amaz0n" మోసాన్ని చూపుతుంది.',
  },
  {
    sampleId: 'legit-sbi',
    captionEn: 'Demo 3/3: Legitimate Bank Alert — allowlist + "Never share OTP" guard prevents false alarms.',
    captionTe: 'డెమో 3/3: నిజమైన బ్యాంక్ అలర్ట్ — అధికారిక డొమైన్ మరియు "OTP చెప్పకండి" ద్వారా సురక్షితంగా గుర్తిస్తుంది.',
  },
];

export default function App() {
  const [uiLang, setUiLang] = useState('en');
  const [category, setCategory] = useState('sms');
  const [inputText, setInputText] = useState('');
  const [analyzedText, setAnalyzedText] = useState('');
  const [result, setResult] = useState(null);
  const [isDeepScanning, setIsDeepScanning] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showLimitations, setShowLimitations] = useState(false);
  const [demoState, setDemoState] = useState({ running: false, step: 0, caption: '' });

  const clientCacheRef = useRef(new Map());
  const abortRef = useRef(null);
  const demoTimersRef = useRef([]);

  const t = UI_COPY[uiLang];

  useEffect(() => {
    return () => {
      demoTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const recordHistory = (text, cat, finalRes) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => !(item.text === text && item.category === cat));
      return [{ id: `${Date.now()}-${Math.random()}`, text, category: cat, result: finalRes }, ...filtered].slice(0, 15);
    });
  };

  const handleAnalyze = async (overrideText = null, overrideCat = null, overrideLang = null) => {
    const raw = (overrideText !== null ? overrideText : inputText).slice(0, 2000);
    const activeCat = overrideCat || category;
    const activeLang = overrideLang || uiLang;
    if (!raw.trim()) return;

    if (abortRef.current) {
      abortRef.current.abort();
    }

    setAnalyzedText(raw);

    const ruleResult = runRuleEngine(raw, activeCat);
    const cacheKey = `${ruleResult.normalizedText}|${activeCat}|${activeLang}`;

    if (clientCacheRef.current.has(cacheKey)) {
      const cachedRes = clientCacheRef.current.get(cacheKey);
      setIsDeepScanning(false);
      setResult(cachedRes);
      recordHistory(raw, activeCat, cachedRes);
      return;
    }

    const isDecisive = ruleResult.ruleScore > 90 || ruleResult.ruleScore < 10;
    const quickFinal = buildFinalResult({
      ruleResult,
      aiResult: null,
      rawText: raw,
      uiLang: activeLang,
      scanMode: isDecisive ? 'decisive' : 'quick',
      fallbackNotice: null,
    });
    setResult(quickFinal);
    recordHistory(raw, activeCat, quickFinal);

    if (isDecisive) {
      setIsDeepScanning(false);
      clientCacheRef.current.set(cacheKey, quickFinal);
      return;
    }

    setIsDeepScanning(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const activeT = UI_COPY[activeLang] || UI_COPY.en;
    const formatFallbackReason = (reason, detail) => {
      const base = activeT.fallbackReasons?.[reason] || `${activeT.fallbackBanner} (${reason || 'unknown'})`;
      return detail ? `${base} [${detail}]` : base;
    };

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: raw,
          category: activeCat,
          uiLang: activeLang,
        }),
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const errReason =
          res.status === 403
            ? errBody.reason || 'cors_rejected'
            : res.status === 429
              ? 'rate_limited'
              : res.status === 502 || res.status === 504
                ? 'backend_unreachable'
                : errBody.reason || 'network_error';
        throw Object.assign(new Error(errBody.error || `HTTP ${res.status}`), {
          reason: errReason,
          detail: errBody.error ? '' : `HTTP ${res.status}`,
        });
      }

      const data = await res.json();
      if (data.aiResult) {
        const deepFinal = buildFinalResult({
          ruleResult: data.ruleResult || ruleResult,
          aiResult: data.aiResult,
          rawText: raw,
          uiLang: activeLang,
          scanMode: data.cached ? 'cached' : 'deep',
          fallbackNotice: null,
        });
        clientCacheRef.current.set(cacheKey, deepFinal);
        setResult(deepFinal);
        recordHistory(raw, activeCat, deepFinal);
      } else {
        const fallbackFinal = buildFinalResult({
          ruleResult,
          aiResult: null,
          rawText: raw,
          uiLang: activeLang,
          scanMode: data.reason === 'decisive_rule_score' ? 'decisive' : 'quick',
          fallbackNotice:
            data.reason === 'decisive_rule_score'
              ? null
              : formatFallbackReason(data.reason, data.detail),
        });
        setResult(fallbackFinal);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      const errReason =
        err?.name === 'AbortError'
          ? 'timeout'
          : err?.reason || (err instanceof TypeError ? 'backend_unreachable' : 'network_error');
      const fallbackFinal = buildFinalResult({
        ruleResult,
        aiResult: null,
        rawText: raw,
        uiLang: activeLang,
        scanMode: 'quick',
        fallbackNotice: formatFallbackReason(errReason, err?.detail || err?.message),
      });
      setResult(fallbackFinal);
    } finally {
      setIsDeepScanning(false);
    }
  };

  const handleLanguageToggle = () => {
    const nextLang = uiLang === 'en' ? 'te' : 'en';
    setUiLang(nextLang);
    if (analyzedText.trim()) {
      handleAnalyze(analyzedText, category, nextLang);
    }
  };

  const handleSampleClick = (sample) => {
    stopDemo();
    setCategory(sample.category);
    setInputText(sample.text);
    handleAnalyze(sample.text, sample.category, uiLang);
  };

  const stopDemo = () => {
    demoTimersRef.current.forEach(clearTimeout);
    demoTimersRef.current = [];
    setDemoState({ running: false, step: 0, caption: '' });
  };

  const startDemo = () => {
    stopDemo();
    DEMO_SEQUENCE.forEach((stepItem, index) => {
      const timer = setTimeout(() => {
        const sample = SAMPLE_SCAMS.find((s) => s.id === stepItem.sampleId);
        if (!sample) return;
        setCategory(sample.category);
        setInputText(sample.text);
        setDemoState({
          running: true,
          step: index + 1,
          caption: uiLang === 'te' ? stepItem.captionTe : stepItem.captionEn,
        });
        handleAnalyze(sample.text, sample.category, uiLang);
      }, index * 2400);
      demoTimersRef.current.push(timer);
    });

    const endTimer = setTimeout(() => {
      setDemoState((prev) => ({ ...prev, running: false }));
    }, DEMO_SEQUENCE.length * 2400 + 200);
    demoTimersRef.current.push(endTimer);
  };

  const handleClear = () => {
    stopDemo();
    if (abortRef.current) abortRef.current.abort();
    setInputText('');
    setAnalyzedText('');
    setResult(null);
    setIsDeepScanning(false);
  };

  const handleHistorySelect = (item) => {
    stopDemo();
    setCategory(item.category);
    setInputText(item.text);
    setAnalyzedText(item.text);
    setResult(item.result);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      {/* MASTHEAD */}
      <header className="hairline-b bg-[var(--surface)] no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D9381E] text-white flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif-editorial text-2xl font-bold tracking-tight leading-none">
                {t.brandTitle}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">{t.brandSub}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={demoState.running ? stopDemo : startDemo}
              className={`tactile-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium border cursor-pointer ${
                demoState.running
                  ? 'bg-[#D9381E] text-white border-[#D9381E]'
                  : 'bg-[var(--bg)] border-[#D6D3CD] hover:border-[#141413]'
              }`}
            >
              {demoState.running ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {demoState.running ? t.demoRunning : t.demoBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowHowItWorks((v) => !v);
                setShowLimitations(false);
              }}
              className="tactile-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium bg-[var(--bg)] hairline hover:border-[#141413] cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              {t.howItWorksBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowLimitations((v) => !v);
                setShowHowItWorks(false);
              }}
              className="tactile-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium bg-[var(--bg)] hairline hover:border-[#141413] cursor-pointer"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              {t.limitationsBtn}
            </button>

            <button
              type="button"
              onClick={handleLanguageToggle}
              className="tactile-btn inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-[var(--bg)] border border-[#141413] hover:bg-[#EFECE6] cursor-pointer"
              title="Switch language (English / Telugu)"
            >
              <Languages className="w-4 h-4" />
              {t.langToggle}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        {showHowItWorks && (
          <HowItWorksPanel uiLang={uiLang} onClose={() => setShowHowItWorks(false)} />
        )}
        {showLimitations && (
          <LimitationsPanel uiLang={uiLang} onClose={() => setShowLimitations(false)} />
        )}

        {demoState.caption && (
          <div className="bg-[#141413] text-[#F7F6F2] px-4 py-3 flex items-center justify-between gap-3 no-print">
            <span className="text-sm font-medium">{demoState.caption}</span>
            <button
              type="button"
              onClick={stopDemo}
              className="font-mono-score text-xs px-2 py-1 border border-[#F7F6F2] cursor-pointer shrink-0"
            >
              DISMISS
            </button>
          </div>
        )}

        {/* INPUT COMPOSER */}
        <section className="bg-[var(--surface)] hairline p-4 sm:p-6 space-y-4 no-print">
          <div className="flex flex-wrap gap-1.5 pb-3 hairline-b" role="tablist" aria-label="Scam Categories">
            {SCAM_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`tactile-btn px-3.5 py-2.5 text-sm font-medium border cursor-pointer ${
                    active
                      ? 'bg-[#141413] text-white border-[#141413]'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[#D6D3CD] hover:border-[#141413]'
                  }`}
                >
                  {uiLang === 'te' ? cat.labelTe : cat.labelEn}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="scam-input" className="text-sm font-medium text-[var(--ink)]">
                {t.pasteLabel}
              </label>
              <span className="font-mono-score text-xs text-[var(--ink-muted)]">
                {inputText.length}/2000 {t.charCount}
              </span>
            </div>
            <textarea
              id="scam-input"
              rows={4}
              maxLength={2000}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.placeholderByCat[category]}
              className="w-full p-3.5 text-base bg-[var(--bg)] border border-[#D6D3CD] focus:border-[#141413] focus:outline-none resize-y"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  stopDemo();
                  handleAnalyze();
                }}
                disabled={!inputText.trim()}
                className="tactile-btn px-6 py-3 text-base font-semibold bg-[#D9381E] text-white border border-[#D9381E] hover:bg-[#b82d17] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {isDeepScanning ? t.analyzingBtn : t.analyzeBtn}
              </button>
              {inputText && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="tactile-btn px-4 py-3 text-sm font-medium bg-[var(--bg)] hairline hover:border-[#141413] cursor-pointer"
                >
                  {t.clearBtn}
                </button>
              )}
            </div>
            <div className="text-right space-y-0.5">
              <span className="block font-mono-score text-xs text-[var(--ink-muted)]">
                {t.helplineBadge}
              </span>
              <span className="block text-xs text-[var(--ink-muted)]">
                {t.privacyNote}
              </span>
            </div>
          </div>

          <div className="pt-3 hairline-t space-y-2">
            <p className="text-xs font-mono-score uppercase tracking-wider text-[var(--ink-muted)]">
              {t.samplesHeading}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {SAMPLE_SCAMS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSampleClick(sample)}
                  className="tactile-btn text-left p-2.5 bg-[var(--bg)] hairline hover:border-[#141413] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="text-sm font-medium text-[var(--ink)] truncate">
                    {uiLang === 'te' ? sample.titleTe : sample.titleEn}
                  </span>
                  <span className="font-mono-score text-[11px] text-[var(--ink-muted)] shrink-0">
                    {uiLang === 'te' ? sample.tagTe : sample.tagEn}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RESULT SCREEN */}
        <ResultView
          result={result}
          rawText={analyzedText}
          t={t}
          uiLang={uiLang}
          isDeepScanning={isDeepScanning}
        />

        {/* SESSION HISTORY & SCAM RADAR */}
        <SessionRadar
          history={history}
          uiLang={uiLang}
          title={t.historyTitle}
          emptyText={t.noHistory}
          clearLabel={t.clearHistoryBtn}
          onSelect={handleHistorySelect}
          onClear={() => setHistory([])}
        />
      </main>
    </div>
  );
}
