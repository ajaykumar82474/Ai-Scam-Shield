import React from 'react';
import { Link2, ShieldCheck, AlertOctagon } from 'lucide-react';

const ISSUE_LABELS = {
  en: {
    raw_ip: 'Raw IP address (no domain name)',
    url_shortener: 'URL shortener hides destination',
    typosquatting: 'Typosquatted lookalike brand',
    brand_impersonation: 'Brand name in unofficial domain',
    suspicious_tld: 'High-risk domain extension',
    insecure_http: 'Unencrypted HTTP link',
    deep_subdomain: 'Excessive nested subdomains',
  },
  te: {
    raw_ip: 'డొమైన్ లేకుండా నేరుగా IP అడ్రస్',
    url_shortener: 'అసలు లింక్ దాచే షార్ట్ URL',
    typosquatting: 'అసలు బ్రాండ్ పేరును పోలిన నకిలీ అక్షరాలు',
    brand_impersonation: 'అనధికారిక డొమైన్‌లో బ్రాండ్ పేరు',
    suspicious_tld: 'అనుమానాస్పద డొమైన్ పొడిగింపు',
    insecure_http: 'సురక్షితం కాని HTTP లింక్',
    deep_subdomain: 'అదనపు నకిలీ సబ్‌డొమైన్‌లు',
  },
};

export default function UrlAnatomy({ urls = [], uiLang = 'en', title }) {
  if (!urls.length) return null;
  const labels = ISSUE_LABELS[uiLang] || ISSUE_LABELS.en;

  return (
    <section className="bg-[var(--surface)] hairline p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link2 className="w-5 h-5 text-[var(--ink)]" />
          <h3 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">
            {title}
          </h3>
        </div>
        <span className="font-mono-score text-xs text-[var(--ink-muted)]">
          {urls.length} {urls.length === 1 ? 'LINK' : 'LINKS'}
        </span>
      </div>

      <div className="space-y-4">
        {urls.map((u, idx) => {
          const isRisky = u.issues.length > 0 && !u.isAllowlisted;
          return (
            <div key={`${u.raw}-${idx}`} className="bg-[var(--bg)] hairline p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <code className="font-mono-score text-xs sm:text-sm break-all select-all text-[var(--ink)]">
                  {u.raw}
                </code>
                <div className="flex flex-wrap items-center gap-1.5">
                  {!u.isAllowlisted && (
                    <span className="font-mono-score text-[11px] font-semibold px-2 py-0.5 bg-[#141413] text-white">
                      DO NOT OPEN
                    </span>
                  )}
                  {u.isAllowlisted ? (
                    <span className="inline-flex items-center gap-1.5 font-mono-score text-xs px-2 py-0.5 bg-[#E9F3ED] text-[#1F5E3B] border border-[#1F5E3B]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      OFFICIAL ALLOWLIST
                    </span>
                  ) : isRisky ? (
                    <span className="inline-flex items-center gap-1.5 font-mono-score text-xs px-2 py-0.5 bg-[#FBE9E6] text-[#D9381E] border border-[#D9381E]">
                      <AlertOctagon className="w-3.5 h-3.5" />
                      SUSPICIOUS STRUCTURE
                    </span>
                  ) : (
                    <span className="font-mono-score text-xs px-2 py-0.5 bg-[#EFECE6] text-[var(--ink-muted)] border border-[#D6D3CD]">
                      UNVERIFIED DOMAIN
                    </span>
                  )}
                </div>
              </div>

              {/* Protocol / Subdomain / Domain / TLD Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <PartBox
                  label="PROTOCOL"
                  value={u.protocol === 'none' ? '(none)' : `${u.protocol}://`}
                  suspicious={u.issues.includes('insecure_http')}
                />
                <PartBox
                  label="SUBDOMAIN"
                  value={u.subdomain || '(none)'}
                  suspicious={u.issues.includes('deep_subdomain') || (u.brandImpersonation && u.subdomain)}
                />
                <PartBox
                  label={u.isIp ? 'IP HOST' : 'DOMAIN'}
                  value={u.isIp ? u.hostname : u.domain}
                  suspicious={
                    u.isIp ||
                    u.isShortener ||
                    Boolean(u.typosquatOf) ||
                    Boolean(u.brandImpersonation)
                  }
                  safe={u.isAllowlisted}
                />
                <PartBox
                  label="TLD"
                  value={u.isIp ? 'N/A' : `.${u.tld}`}
                  suspicious={u.issues.includes('suspicious_tld')}
                  safe={u.isAllowlisted}
                />
              </div>

              {u.path && (
                <div className="text-xs font-mono-score text-[var(--ink-muted)] break-all">
                  PATH: {u.path}
                </div>
              )}

              {u.issues.length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {u.issues.map((issue) => (
                    <li
                      key={issue}
                      className="text-xs px-2.5 py-1 bg-[#FBE9E6] text-[#D9381E] border border-[#D9381E]"
                    >
                      {labels[issue] || issue}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PartBox({ label, value, suspicious = false, safe = false }) {
  const style = suspicious
    ? 'bg-[#FBE9E6] border-[#D9381E] text-[#D9381E]'
    : safe
      ? 'bg-[#E9F3ED] border-[#1F5E3B] text-[#1F5E3B]'
      : 'bg-white border-[#D6D3CD] text-[var(--ink)]';

  return (
    <div className={`border p-2.5 ${style}`}>
      <p className="font-mono-score text-[10px] tracking-wider opacity-80">{label}</p>
      <p className="font-mono-score text-xs sm:text-sm font-semibold break-all mt-0.5">{value}</p>
    </div>
  );
}
