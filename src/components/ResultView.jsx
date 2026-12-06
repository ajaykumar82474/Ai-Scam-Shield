import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  HelpCircle,
  PhoneCall,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import HighlightedText from './HighlightedText.jsx';
import UrlAnatomy from './UrlAnatomy.jsx';
import ScamAutopsy from './ScamAutopsy.jsx';
import FamilyShareCard from './FamilyShareCard.jsx';
import { UnderTheHood } from './InfoPanels.jsx';

export default function ResultView({
  result,
  rawText,
  t,
  uiLang,
  isDeepScanning,
}) {
  const [activeFlagIdx, setActiveFlagIdx] = useState(0);
  const [copiedReply, setCopiedReply] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  if (!result) {
    return (
      <div className="bg-[var(--surface)] hairline p-8 flex flex-col justify-center min-h-[300px]">
        <p className="font-mono-score text-xs uppercase tracking-widest text-[var(--ink-muted)] mb-2">
          STATUS // STANDBY
        </p>
        <h2 className="font-serif-editorial text-2xl font-semibold text-[var(--ink)] mb-2">
          {t.emptyTitle}
        </h2>
        <p className="text-[var(--ink-muted)] text-[15px] max-w-md">{t.emptyDesc}</p>
      </div>
    );
  }

  const verdictStyle = {
    dangerous: {
      border: 'border-l-4 border-l-[#D9381E]',
      barFill: 'bg-[#D9381E]',
      Icon: ShieldAlert,
    },
    suspicious: {
      border: 'border-l-4 border-l-[#9A5B00]',
      barFill: 'bg-[#9A5B00]',
      Icon: AlertTriangle,
    },
    safe: {
      border: 'border-l-4 border-l-[#1F5E3B]',
      barFill: 'bg-[#1F5E3B]',
      Icon: CheckCircle2,
    },
    uncertain: {
      border: 'border-l-4 border-l-[#5A5751]',
      barFill: 'bg-[#5A5751]',
      Icon: HelpCircle,
    },
  }[result.verdict] || {
    border: 'border-l-4 border-l-[#5A5751]',
    barFill: 'bg-[#5A5751]',
    Icon: HelpCircle,
  };

  const VerdictIcon = verdictStyle.Icon;

  const scanLabel =
    result.scanMode === 'deep'
      ? t.deepScanTag
      : result.scanMode === 'cached'
        ? t.cachedTag
        : result.scanMode === 'decisive'
          ? t.decisiveTag
          : t.quickScanTag;

  const handleCopyReply = async () => {
    if (!result.saferReply) return;
    try {
      await navigator.clipboard.writeText(result.saferReply);
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyReport = async () => {
    const lines = [
      `AI SCAM SHIELD REPORT`,
      `Verdict: ${t.verdictLabels[result.verdict]} (RISK // ${result.score}/100)`,
      `Category: ${result.scamType} | Confidence: ${result.confidence}`,
      ``,
      `Analyzed Content:`,
      rawText,
      ``,
      `Red Flags:`,
      ...(result.redFlags.length
        ? result.redFlags.map((f, i) => `${i + 1}. "${f.quote}" — ${f.reason}`)
        : ['None detected.']),
      ``,
      `Recommended Actions:`,
      ...result.advice.map((a, i) => `${i + 1}. ${a}`),
      ``,
      `National Cyber Crime Helpline (India): Call 1930 | https://cybercrime.gov.in`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 1800);
    } catch {
      // ignore
    }
  };

  const activeFlag = result.redFlags[activeFlagIdx] || result.redFlags[0] || null;

  return (
    <div className="space-y-5">
      {isDeepScanning && (
        <div className="bg-[var(--surface)] hairline px-4 py-2.5 flex items-center justify-between gap-3 no-print">
          <span className="font-mono-score text-xs text-[var(--ink-muted)]">
            UPGRADING TO DEEP SCAN (GEMINI FLASH)…
          </span>
          <span className="h-2 w-24 bg-[#EFECE6] overflow-hidden relative">
            <span className="block h-full w-1/2 bg-[#141413] animate-pulse" />
          </span>
        </div>
      )}

      {result.fallbackNotice && !isDeepScanning && (
        <div className="bg-[#FDF3E1] border border-[#D6D3CD] px-4 py-2.5 text-sm text-[#141413] no-print">
          {result.fallbackNotice}
        </div>
      )}

      {/* DOMINANT VERDICT & SCORE PANEL */}
      <section className={`bg-[var(--surface)] hairline ${verdictStyle.border} p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 hairline-b">
          <span className="font-mono-score text-xs tracking-wider text-[var(--ink-muted)] uppercase">
            {scanLabel} · {result.signals?.latencyMs ?? 1}ms
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-score text-sm font-semibold px-2.5 py-1 border border-[var(--ink)] bg-[var(--bg)]">
              RISK // {result.score}
            </span>
            <button
              type="button"
              onClick={handleCopyReport}
              className="tactile-btn no-print inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-[var(--bg)] hairline hover:border-[#141413] cursor-pointer"
            >
              {copiedReport ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedReport ? t.copied : t.copyReportBtn}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="tactile-btn no-print inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-[var(--bg)] hairline hover:border-[#141413] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              {t.printBtn}
            </button>
          </div>
        </div>

        <div className="pt-5 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-end">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <VerdictIcon className="w-6 h-6 shrink-0" />
              <span className="text-xs font-mono-score uppercase tracking-wider px-2 py-0.5 border hairline">
                {t.confidenceLabel}: {result.confidence?.toUpperCase()}
              </span>
            </div>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]">
              {t.verdictLabels[result.verdict]}
            </h2>
            <p className="mt-1.5 text-base font-medium text-[var(--ink-muted)]">
              {result.scamType}
            </p>
          </div>

          <div className="min-w-[160px] text-left md:text-right">
            <div className="font-mono-score text-4xl font-semibold text-[var(--ink)] leading-none">
              {result.score}
              <span className="text-base text-[var(--ink-muted)] font-normal">/100</span>
            </div>
            <div className="mt-2.5 h-3 w-full md:w-44 bg-[#EFECE6] border border-[#D6D3CD]">
              <div
                className={`h-full ${verdictStyle.barFill} transition-all duration-200`}
                style={{ width: `${Math.max(4, result.score)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECONDARY ASYMMETRIC PANELS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* WHY THIS LOOKS RISKY (7 cols) */}
        <section className="lg:col-span-7 bg-[var(--surface)] hairline p-5 space-y-4">
          <div>
            <h3 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">
              {result.verdict === 'safe' ? t.whySafeTitle : t.whyRiskyTitle}
            </h3>
            {result.redFlags.length > 0 && (
              <p className="text-sm text-[var(--ink-muted)] mt-0.5">{t.tapFlagHint}</p>
            )}
          </div>

          <HighlightedText
            text={rawText}
            redFlags={result.redFlags}
            activeIdx={activeFlagIdx}
            onSelect={setActiveFlagIdx}
          />

          {result.redFlags.length === 0 ? (
            <p className="text-[15px] text-[var(--safe)] bg-[var(--safe-soft)] p-3.5 hairline">
              {t.noFlagsText}
            </p>
          ) : (
            <div className="space-y-2.5">
              {activeFlag && (
                <div className="p-3.5 bg-[#FBE9E6] border border-[#D9381E]">
                  <p className="font-mono-score text-xs text-[#D9381E] uppercase mb-1">
                    SELECTED CLUE #{(activeFlagIdx < result.redFlags.length ? activeFlagIdx : 0) + 1}
                  </p>
                  <p className="text-sm font-semibold text-[var(--ink)] break-all">
                    “{activeFlag.quote}”
                  </p>
                  <p className="text-[15px] text-[var(--ink)] mt-1">{activeFlag.reason}</p>
                </div>
              )}

              <ul className="divide-y divide-[#D6D3CD] border border-[#D6D3CD]">
                {result.redFlags.map((flag, idx) => (
                  <li key={`${flag.quote}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => setActiveFlagIdx(idx)}
                      className={`w-full text-left p-3 transition-colors cursor-pointer ${
                        idx === activeFlagIdx ? 'bg-[#EFECE6]' : 'bg-white hover:bg-[#F7F6F2]'
                      }`}
                    >
                      <span className="font-mono-score text-xs text-[#D9381E] mr-2">
                        [{idx + 1}]
                      </span>
                      <span className="font-semibold text-sm text-[var(--ink)] break-all">
                        “{flag.quote}”
                      </span>
                      <p className="text-sm text-[var(--ink-muted)] mt-1">{flag.reason}</p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* WHAT YOU SHOULD DO (5 cols) */}
        <section className="lg:col-span-5 bg-[var(--surface)] hairline p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <h3 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">
              {t.whatToDoTitle}
            </h3>

            <ol className="space-y-3">
              {result.advice.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-[15px] text-[var(--ink)]">
                  <span className="font-mono-score text-xs font-semibold px-1.5 py-0.5 bg-[#EFECE6] border border-[#D6D3CD] mt-0.5 shrink-0">
                    0{i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="p-3.5 bg-[#EFECE6] border border-[#141413] flex items-start gap-3">
              <PhoneCall className="w-5 h-5 text-[#D9381E] shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-[var(--ink)]">{t.helplineBadge}</p>
              </div>
            </div>
          </div>

          {result.saferReply && (
            <div className="pt-4 hairline-t space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  {t.saferReplyTitle}
                </p>
                <button
                  type="button"
                  onClick={handleCopyReply}
                  className="tactile-btn no-print inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-[var(--bg)] hairline hover:border-[#141413] cursor-pointer"
                >
                  {copiedReply ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedReply ? t.copied : t.copyReply}
                </button>
              </div>
              <p className="text-sm bg-[var(--bg)] hairline p-3 text-[var(--ink)]">
                {result.saferReply}
              </p>
            </div>
          )}
        </section>
      </div>

      {/* PHASE 2 DIFFERENTIATORS */}
      <UrlAnatomy
        urls={result.signals?.urls || []}
        uiLang={uiLang}
        title={t.urlAnatomyTitle}
      />

      <ScamAutopsy
        detectedTactics={result.autopsyTactics || []}
        uiLang={uiLang}
        title={t.scamAutopsyTitle}
        emptyText={t.noTacticsText}
      />

      <FamilyShareCard
        result={result}
        uiLang={uiLang}
        title={t.shareCardTitle}
        downloadLabel={t.downloadCardBtn}
      />

      <UnderTheHood result={result} label={t.underHoodBtn} />
    </div>
  );
}
