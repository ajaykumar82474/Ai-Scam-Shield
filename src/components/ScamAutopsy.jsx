import React from 'react';

const ALL_TACTICS = [
  {
    id: 'urgency',
    en: 'Urgency',
    te: 'అత్యవసర ఒత్తిడి',
    descEn: 'Pressures you to act immediately so you skip verifying with family or your bank.',
    descTe: 'ఆలోచించకుండా వెంటనే స్పందించేలా సమయ ఒత్తిడి పెడుతుంది.',
  },
  {
    id: 'authority',
    en: 'Authority',
    te: 'అధికార వేషధారణ',
    descEn: 'Poses as a bank, police, CBI, TRAI, or major brand to make you obey.',
    descTe: 'బ్యాంక్, పోలీస్, CBI లేదా పెద్ద సంస్థ పేరుతో నమ్మించి ఆదేశిస్తుంది.',
  },
  {
    id: 'fear',
    en: 'Fear',
    te: 'భయం',
    descEn: 'Threatens account freeze, legal arrest, or power cut to trigger panic.',
    descTe: 'ఖాతా బ్లాక్, అరెస్ట్ లేదా కరెంట్ కట్ అవుతుందని భయపెడుతుంది.',
  },
  {
    id: 'greed',
    en: 'Greed / Bait',
    te: 'ఆశ చూపడం',
    descEn: 'Dangles unexpected prizes, refunds, or easy daily income.',
    descTe: 'లాటరీ, రీఫండ్ లేదా సులభమైన రోజువారీ ఆదాయం ఆశ చూపుతుంది.',
  },
  {
    id: 'secrecy',
    en: 'Secrecy / Isolation',
    te: 'రహస్యం / ఒంటరి చేయడం',
    descEn: 'Asks for private OTPs/PINs, screen access, or warns you not to tell anyone.',
    descTe: 'OTP/PIN అడగడం లేదా ఇతరులకు చెప్పవద్దని ఒంటరి చేయడం.',
  },
];

export default function ScamAutopsy({ detectedTactics = [], uiLang = 'en', title, emptyText }) {
  const activeSet = new Set(detectedTactics.map((t) => t.id));
  const hasAny = activeSet.size > 0;

  return (
    <section className="bg-[var(--surface)] hairline p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">{title}</h3>
        <span className="font-mono-score text-xs text-[var(--ink-muted)]">
          {activeSet.size}/5 TRIGGERS
        </span>
      </div>

      {!hasAny ? (
        <p className="text-sm text-[var(--ink-muted)] bg-[var(--bg)] hairline p-3.5">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {ALL_TACTICS.map((tactic) => {
            const active = activeSet.has(tactic.id);
            return (
              <div
                key={tactic.id}
                className={`p-3 border ${
                  active
                    ? 'bg-[#FBE9E6] border-[#D9381E] text-[var(--ink)]'
                    : 'bg-[var(--bg)] border-[#D6D3CD] text-[var(--ink-muted)] opacity-65'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-semibold text-sm">
                    {uiLang === 'te' ? tactic.te : tactic.en}
                  </span>
                  <span className="font-mono-score text-[10px] uppercase">
                    {active ? 'USED' : '—'}
                  </span>
                </div>
                <p className="text-xs leading-snug">
                  {uiLang === 'te' ? tactic.descTe : tactic.descEn}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
