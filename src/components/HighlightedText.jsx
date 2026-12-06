import React from 'react';

/**
 * Renders original text with exact red-flag substrings highlighted.
 * Tap or hover any highlight to inspect its reason.
 */
export default function HighlightedText({ text, redFlags = [], activeIdx, onSelect }) {
  if (!text) return null;

  // Locate non-overlapping exact substring ranges
  const spans = [];
  redFlags.forEach((flag, idx) => {
    if (!flag.quote) return;
    const start = text.indexOf(flag.quote);
    if (start === -1) return;
    const end = start + flag.quote.length;
    const overlaps = spans.some((s) => !(end <= s.start || start >= s.end));
    if (!overlaps) {
      spans.push({ start, end, flag, idx });
    }
  });

  spans.sort((a, b) => a.start - b.start);

  const pieces = [];
  let cursor = 0;
  spans.forEach((span) => {
    if (span.start > cursor) {
      pieces.push({ type: 'text', content: text.slice(cursor, span.start) });
    }
    pieces.push({
      type: 'flag',
      content: text.slice(span.start, span.end),
      flag: span.flag,
      idx: span.idx,
    });
    cursor = span.end;
  });
  if (cursor < text.length) {
    pieces.push({ type: 'text', content: text.slice(cursor) });
  }

  return (
    <div className="bg-[var(--bg)] hairline p-4 text-[15px] leading-relaxed whitespace-pre-wrap break-words text-[var(--ink)]">
      {pieces.map((p, i) => {
        if (p.type === 'text') {
          return <span key={i}>{p.content}</span>;
        }
        const isActive = activeIdx === p.idx;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(p.idx)}
            onMouseEnter={() => onSelect(p.idx)}
            className={`inline text-left px-1 py-0.5 mx-0.5 border-b-2 transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#D9381E] text-white border-[#141413]'
                : 'bg-[#FBE9E6] text-[#141413] border-[#D9381E] hover:bg-[#f6d5cf]'
            }`}
            title={p.flag.reason}
          >
            {p.content}
          </button>
        );
      })}
    </div>
  );
}
