import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let linesDrawn = 0;

  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      linesDrawn++;
      if (linesDrawn >= maxLines) {
        ctx.fillText(`${line}…`, x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      line = words[n];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export default function FamilyShareCard({ result, uiLang = 'en', title, downloadLabel }) {
  const canvasRef = useRef(null);
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;
    const ctx = canvas.getContext('2d');
    const W = 800;
    const H = 500;
    canvas.width = W;
    canvas.height = H;

    // Warm off-white background
    ctx.fillStyle = '#F7F6F2';
    ctx.fillRect(0, 0, W, H);

    // Outer border
    ctx.strokeStyle = '#141413';
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    // Top banner
    const bannerColor =
      result.verdict === 'dangerous'
        ? '#D9381E'
        : result.verdict === 'suspicious'
          ? '#9A5B00'
          : '#1F5E3B';
    ctx.fillStyle = bannerColor;
    ctx.fillRect(16, 16, W - 32, 74);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('AI SCAM SHIELD — FAMILY ALERT', 40, 61);

    ctx.font = 'bold 20px monospace';
    const scoreBadge = `RISK // ${result.score}/100`;
    const badgeWidth = ctx.measureText(scoreBadge).width;
    ctx.fillText(scoreBadge, W - 40 - badgeWidth, 61);

    // Verdict & Scam Type
    ctx.fillStyle = '#141413';
    ctx.font = 'bold 30px Georgia, serif';
    const headline =
      result.verdict === 'dangerous'
        ? 'WARNING: LIKELY SCAM — DO NOT ENGAGE'
        : result.verdict === 'suspicious'
          ? 'CAUTION: SUSPICIOUS MESSAGE'
          : 'CHECK RESULT: LIKELY SAFE';
    ctx.fillText(headline, 40, 140);

    ctx.fillStyle = '#5A5751';
    ctx.font = '18px sans-serif';
    ctx.fillText(`Category: ${result.scamType}`, 40, 174);

    // Divider
    ctx.strokeStyle = '#D6D3CD';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(40, 196);
    ctx.lineTo(W - 40, 196);
    ctx.stroke();

    // Key Red Flags
    ctx.fillStyle = '#141413';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('WHY TO BE CAREFUL:', 40, 228);

    let cursorY = 258;
    ctx.font = '16px sans-serif';
    const flags = result.redFlags.slice(0, 2);
    if (flags.length === 0) {
      ctx.fillStyle = '#1F5E3B';
      cursorY = wrapCanvasText(
        ctx,
        'No urgent scam traps or fake links found. Still never share OTP or PIN.',
        40,
        cursorY,
        W - 80,
        24,
        2
      );
    } else {
      flags.forEach((f, i) => {
        ctx.fillStyle = '#D9381E';
        ctx.fillText(`• Clue ${i + 1}:`, 40, cursorY);
        ctx.fillStyle = '#141413';
        cursorY = wrapCanvasText(ctx, f.reason, 118, cursorY, W - 158, 23, 2) + 8;
      });
    }

    // Bottom Helpline Strip
    ctx.fillStyle = '#EFECE6';
    ctx.fillRect(40, 392, W - 80, 74);
    ctx.strokeStyle = '#141413';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 392, W - 80, 74);

    ctx.fillStyle = '#D9381E';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('NEVER SHARE OTP / PIN  ·  DO NOT CLICK UNKNOWN LINKS', 60, 424);

    ctx.fillStyle = '#141413';
    ctx.font = '16px monospace';
    ctx.fillText('Report Cyber Fraud in India: Call 1930  |  cybercrime.gov.in', 60, 452);

    try {
      setDataUrl(canvas.toDataURL('image/png'));
    } catch {
      // ignore
    }
  }, [result, uiLang]);

  if (!result) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `scam-shield-alert-${result.score}.png`;
    a.click();
  };

  const safeReason = result.redFlags[0]?.reason
    ? result.redFlags[0].reason
        .replace(/https?:\/\//gi, 'hxxp://')
        .replace(/([a-z0-9-])\.([a-z]{2,})/gi, '$1[.]$2')
    : '';

  const whatsappText = encodeURIComponent(
    `⚠️ AI Scam Shield Alert (Risk: ${result.score}/100 - ${result.scamType})\n` +
      (safeReason ? `Why risky: ${safeReason}\n` : '') +
      `Never share OTP/PIN or click unknown links. Report cyber fraud at 1930 or cybercrime.gov.in.`
  );

  return (
    <section className="bg-[var(--surface)] hairline p-5 space-y-4 no-print">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">{title}</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="tactile-btn inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-[#141413] text-white border border-[#141413] hover:bg-[#2c2b29] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {downloadLabel}
          </button>
          <a
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="tactile-btn inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-[var(--bg)] border border-[#141413] text-[var(--ink)] hover:bg-[#EFECE6]"
          >
            <Share2 className="w-4 h-4" />
            WhatsApp
          </a>
        </div>
      </div>

      <div className="border border-[#D6D3CD] bg-[var(--bg)] p-2 overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-auto max-w-[680px] block mx-auto" />
      </div>
    </section>
  );
}
