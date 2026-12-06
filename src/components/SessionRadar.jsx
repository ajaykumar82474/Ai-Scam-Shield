import React from 'react';
import { SCAM_CATEGORIES } from '../engine/constants.js';

export default function SessionRadar({
  history = [],
  uiLang = 'en',
  title,
  emptyText,
  clearLabel,
  onSelect,
  onClear,
}) {
  const counts = SCAM_CATEGORIES.map((cat) => {
    const items = history.filter((h) => h.category === cat.id);
    const risky = items.filter((h) => h.result.verdict === 'dangerous' || h.result.verdict === 'suspicious').length;
    return {
      id: cat.id,
      label: uiLang === 'te' ? cat.labelTe : cat.labelEn,
      total: items.length,
      risky,
    };
  });

  const maxCount = Math.max(1, ...counts.map((c) => c.total));

  return (
    <section className="bg-[var(--surface)] hairline p-5 space-y-4 no-print">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">{title}</h3>
        <div className="flex items-center gap-2.5">
          <span className="font-mono-score text-xs text-[var(--ink-muted)]">
            {history.length} SCANNED
          </span>
          {history.length > 0 && onClear && (
            <button
              type="button"
              onClick={onClear}
              className="tactile-btn font-mono-score text-xs px-2.5 py-1 bg-[var(--bg)] hairline hover:border-[#141413] cursor-pointer"
            >
              {clearLabel}
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <p className="text-sm text-[var(--ink-muted)]">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Small Scam Radar SVG Bar Chart (5 cols) */}
          <div className="lg:col-span-5 bg-[var(--bg)] hairline p-4 space-y-3">
            <p className="font-mono-score text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              SCAM RADAR // BY CHANNEL
            </p>
            <svg
              viewBox="0 0 320 165"
              className="w-full h-auto"
              role="img"
              aria-label="Scam Radar distribution chart"
            >
              {counts.map((row, i) => {
                const y = 12 + i * 30;
                const totalW = Math.round((row.total / maxCount) * 145);
                const riskyW = Math.round((row.risky / maxCount) * 145);
                return (
                  <g key={row.id}>
                    <text
                      x="0"
                      y={y + 13}
                      fontSize="11"
                      fill="#141413"
                      fontFamily="DM Sans, sans-serif"
                    >
                      {row.label.slice(0, 16)}
                    </text>
                    <rect x="130" y={y + 2} width="145" height="14" fill="#EFECE6" stroke="#D6D3CD" strokeWidth="1" />
                    {totalW > 0 && <rect x="130" y={y + 2} width={totalW} height="14" fill="#1F5E3B" />}
                    {riskyW > 0 && <rect x="130" y={y + 2} width={riskyW} height="14" fill="#D9381E" />}
                    <text
                      x="284"
                      y={y + 13}
                      fontSize="11"
                      fill="#141413"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {row.total}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="flex items-center gap-4 text-[11px] font-mono-score text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#D9381E] inline-block" /> RISKY
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#1F5E3B] inline-block" /> SAFE
              </span>
            </div>
          </div>

          {/* Clickable Session History List (7 cols) */}
          <div className="lg:col-span-7 divide-y divide-[#D6D3CD] border border-[#D6D3CD] max-h-[250px] overflow-y-auto">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className="w-full text-left p-3 bg-white hover:bg-[#F7F6F2] flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--ink)] truncate">{item.text}</p>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    {item.result.scamType} · {item.category.toUpperCase()}
                  </p>
                </div>
                <span
                  className={`font-mono-score text-xs font-semibold px-2 py-1 border shrink-0 ${
                    item.result.verdict === 'dangerous'
                      ? 'bg-[#FBE9E6] text-[#D9381E] border-[#D9381E]'
                      : item.result.verdict === 'suspicious'
                        ? 'bg-[#FDF3E1] text-[#9A5B00] border-[#9A5B00]'
                        : 'bg-[#E9F3ED] text-[#1F5E3B] border-[#1F5E3B]'
                  }`}
                >
                  {item.result.score}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
