const DEFAULT_ADVICE = {
  dangerous: {
    en: [
      'Do NOT click any link, download any APK/file, or scan any QR code in this message.',
      'NEVER share your OTP, UPI PIN, ATM PIN, CVV, or Aadhaar/PAN details with anyone.',
      'Block the sender or phone number immediately and delete the chat/message.',
      'Report this scam on cybercrime.gov.in or dial 1930 (National Cyber Crime Helpline).',
      'If you ALREADY shared an OTP or sent money: call 1930 immediately, freeze your bank account/card via your bank’s official app or helpline, and change your banking passwords.',
    ],
    te: [
      'ఈ సందేశంలోని ఏ లింక్‌పైనా క్లిక్ చేయవద్దు, APK ఫైల్ డౌన్‌లోడ్ చేయవద్దు లేదా QR కోడ్ స్కాన్ చేయవద్దు.',
      'మీ OTP, UPI PIN, ATM PIN, CVV లేదా ఆధార్/పాన్ వివరాలను ఎవరితోనూ పంచుకోవద్దు.',
      'వెంటనే పంపిన వారి నంబర్ లేదా ఖాతాను బ్లాక్ చేయండి.',
      'cybercrime.gov.in లో ఫిర్యాదు చేయండి లేదా 1930 (నేషనల్ సైబర్ క్రైమ్ హెల్ప్‌లైన్) కు కాల్ చేయండి.',
      'మీరు ఇప్పటికే OTP చెప్పినా లేదా డబ్బు పంపినా: వెంటనే 1930 కు కాల్ చేయండి, మీ బ్యాంక్ యాప్/హెల్ప్‌లైన్ ద్వారా కార్డు లేదా ఖాతాను ఫ్రీజ్ చేయండి.',
    ],
  },
  suspicious: {
    en: [
      'Pause and verify independently before clicking links or replying.',
      'Open your bank or service’s official app directly instead of using any link or phone number inside this message.',
      'Never share OTP, PIN, or screen-sharing access (AnyDesk/TeamViewer) under any pressure.',
      'If anything feels off, call 1930 or report at cybercrime.gov.in.',
      'If you already shared sensitive details or money: call 1930 immediately and contact your bank’s official fraud desk.',
    ],
    te: [
      'లింక్ క్లిక్ చేసే ముందు లేదా సమాధానం ఇచ్చే ముందు ఆలోచించి స్వతంత్రంగా నిర్ధారించుకోండి.',
      'మెసేజ్‌లోని లింక్ కాకుండా, మీ బ్యాంక్ లేదా సర్వీస్ అధికారిక యాప్‌ను నేరుగా తెరిచి తనిఖీ చేయండి.',
      'ఎలాంటి ఒత్తిడి ఉన్నా OTP, PIN లేదా స్క్రీన్ షేరింగ్ (AnyDesk/TeamViewer) ఇవ్వవద్దు.',
      'అనుమానంగా ఉంటే 1930 కు కాల్ చేయండి లేదా cybercrime.gov.in లో రిపోర్ట్ చేయండి.',
      'మీరు ఇప్పటికే వివరాలు లేదా డబ్బు పంపితే: వెంటనే 1930 కు కాల్ చేసి మీ బ్యాంక్‌కు తెలియజేయండి.',
    ],
  },
  safe: {
    en: [
      'No strong scam indicators were found, and trusted patterns/domains matched.',
      'Still stay cautious: never share OTPs or PINs with anyone claiming to be support.',
      'When logging into banking or shopping portals, prefer opening the official app directly.',
    ],
    te: [
      'ఇందులో ప్రధాన మోసపూరిత సంకేతాలు కనిపించలేదు; సురక్షిత నమూనాలు సరిపోలాయి.',
      'అయినప్పటికీ జాగ్రత్తగా ఉండండి: కస్టమర్ కేర్ పేరుతో అడిగినా OTP లేదా PIN ఎవరికీ చెప్పవద్దు.',
      'బ్యాంకింగ్ లేదా షాపింగ్ కోసం ఎప్పుడూ అధికారిక యాప్‌ను నేరుగా ఉపయోగించండి.',
    ],
  },
  uncertain: {
    en: [
      'The input is too brief or lacks clear links, numbers, or sender details for a definitive verdict.',
      'Paste the full message, sender address, or website link for a deeper assessment.',
      'Do not share OTP, PIN, or money until you verify the sender independently.',
    ],
    te: [
      'ఖచ్చితమైన నిర్ణయం కోసం ఈ సమాచారం చాలా తక్కువగా ఉంది.',
      'పూర్తి మెసేజ్, పంపిన వారి అడ్రస్ లేదా వెబ్‌సైట్ లింక్‌ను పేస్ట్ చేసి మళ్లీ తనిఖీ చేయండి.',
      'నిర్ధారించుకునే వరకు OTP, PIN లేదా డబ్బు పంపవద్దు.',
    ],
  },
};

const DEFAULT_SAFER_REPLY = {
  dangerous: {
    en: 'I do not share OTPs, bank details, or click unverified links. I will verify directly through the official app/branch.',
    te: 'నేను OTP, బ్యాంక్ వివరాలు పంచుకోను మరియు తెలియని లింకులు తెరవను. అధికారిక యాప్ లేదా బ్రాంచ్ ద్వారా నేరుగా నిర్ధారించుకుంటాను.',
  },
  suspicious: {
    en: 'Please share an official reference number. I will verify this independently via the official website/app before proceeding.',
    te: 'దయచేసి అధికారిక రిఫరెన్స్ నంబర్ ఇవ్వండి. నేను అధికారిక వెబ్‌సైట్ లేదా యాప్ ద్వారా నిర్ధారించుకున్న తర్వాతే ముందుకు వెళ్తాను.',
  },
  safe: {
    en: 'No reply needed for automated alerts. Never share OTPs with anyone.',
    te: 'ఆటోమేటెడ్ అలర్ట్‌లకు సమాధానం అవసరం లేదు. OTP ఎవరికీ చెప్పవద్దు.',
  },
  uncertain: {
    en: 'Could you please confirm who you are and provide an official channel so I can verify?',
    te: 'మీరు ఎవరో స్పష్టం చేసి, అధికారిక వివరాలు ఇవ్వగలరా? నేను నిర్ధారించుకుంటాను.',
  },
};

const TACTIC_CATALOG = {
  urgency: {
    labelEn: 'Urgency',
    labelTe: 'అత్యవసర ఒత్తిడి',
    descEn: 'Pressures you to act immediately so you skip verifying with family or your bank.',
    descTe: 'ఆలోచించకుండా వెంటనే స్పందించేలా సమయ ఒత్తిడి పెడుతుంది.',
  },
  authority: {
    labelEn: 'Authority',
    labelTe: 'అధికార వేషధారణ',
    descEn: 'Poses as a bank, police, CBI, TRAI, or major brand to make you obey.',
    descTe: 'బ్యాంక్, పోలీస్, CBI లేదా పెద్ద సంస్థ పేరుతో నమ్మించి ఆదేశిస్తుంది.',
  },
  fear: {
    labelEn: 'Fear',
    labelTe: 'భయం',
    descEn: 'Threatens account freeze, legal arrest, or power cut to trigger panic.',
    descTe: 'ఖాతా బ్లాక్, అరెస్ట్ లేదా కరెంట్ కట్ అవుతుందని భయపెడుతుంది.',
  },
  greed: {
    labelEn: 'Greed / Bait',
    labelTe: 'ఆశ చూపడం',
    descEn: 'Dangles unexpected prizes, refunds, or easy daily income.',
    descTe: 'లాటరీ, రీఫండ్ లేదా సులభమైన రోజువారీ ఆదాయం ఆశ చూపుతుంది.',
  },
  secrecy: {
    labelEn: 'Secrecy / Isolation',
    labelTe: 'రహస్యం / ఒంటరి చేయడం',
    descEn: 'Asks for private OTPs/PINs, screen access, or warns you not to tell anyone.',
    descTe: 'OTP/PIN అడగడం లేదా ఇతరులకు చెప్పవద్దని ఒంటరి చేయడం.',
  },
};

/**
 * Filter AI red flags to ensure every quote is an EXACT substring of rawText.
 */
export function validateRedFlags(flags = [], rawText = '') {
  if (!Array.isArray(flags)) return [];
  const seen = new Set();
  const valid = [];
  for (const item of flags) {
    if (!item || typeof item.quote !== 'string' || typeof item.reason !== 'string') continue;
    const quote = item.quote;
    if (quote.trim().length < 2) continue;
    if (!rawText.includes(quote)) continue;
    if (seen.has(quote)) continue;
    seen.add(quote);
    valid.push({
      quote,
      reason: item.reason.trim(),
    });
  }
  return valid;
}

/**
 * Merge deterministic quick-scan result with optional AI Deep Scan result.
 */
export function buildFinalResult({ ruleResult, aiResult = null, rawText = '', uiLang = 'en', scanMode = 'quick', fallbackNotice = null }) {
  const isTe = uiLang === 'te';

  // Map deterministic flags to current UI language
  const ruleFlagsLocalized = ruleResult.redFlags.map((f) => ({
    quote: f.quote,
    reason: isTe ? f.reasonTe : f.reasonEn,
  }));

  let finalScore = ruleResult.ruleScore;
  let finalVerdict = ruleResult.ruleVerdict;
  let scamType = ruleResult.scamTypeGuess;
  let confidence = ruleResult.confidence;
  let redFlags = ruleFlagsLocalized;
  let advice = DEFAULT_ADVICE[finalVerdict]?.[isTe ? 'te' : 'en'] || DEFAULT_ADVICE.uncertain.en;
  let saferReply = DEFAULT_SAFER_REPLY[finalVerdict]?.[isTe ? 'te' : 'en'] || '';

  if (aiResult && typeof aiResult === 'object') {
    const aiScore = typeof aiResult.score === 'number' ? Math.max(0, Math.min(100, Math.round(aiResult.score))) : ruleResult.ruleScore;

    // Blend rule score and AI score; guardrails prevent AI from clearing blatant technical fraud
    let blended = Math.round(ruleResult.ruleScore * 0.42 + aiScore * 0.58);
    if (ruleResult.hasSuspiciousUrl && ruleResult.redFlags.some((f) => f.reasonEn.includes('Lookalike') || f.reasonEn.includes('IP address'))) {
      blended = Math.max(blended, 75);
    }
    if (ruleResult.matchedGuards.length > 0 && !ruleResult.hasSuspiciousUrl && ruleResult.matchedPhrases.length === 0) {
      blended = Math.min(blended, 25);
    }
    finalScore = Math.max(0, Math.min(100, blended));

    if (aiResult.verdict === 'uncertain' && finalScore < 45 && ruleResult.redFlags.length === 0) {
      finalVerdict = 'uncertain';
    } else if (finalScore >= 65) {
      finalVerdict = 'dangerous';
    } else if (finalScore >= 32) {
      finalVerdict = 'suspicious';
    } else {
      finalVerdict = 'safe';
    }

    if (typeof aiResult.scamType === 'string' && aiResult.scamType.trim()) {
      scamType = aiResult.scamType.trim();
    }
    if (['high', 'medium', 'low'].includes(aiResult.confidence)) {
      confidence = aiResult.confidence;
    }

    const validatedAiFlags = validateRedFlags(aiResult.redFlags, rawText);
    // Combine validated AI flags with any deterministic technical flags whose quote isn't already covered
    const combined = [...validatedAiFlags];
    for (const rf of ruleFlagsLocalized) {
      if (!combined.some((af) => af.quote === rf.quote || af.quote.includes(rf.quote) || rf.quote.includes(af.quote))) {
        combined.push(rf);
      }
    }
    if (combined.length > 0) {
      redFlags = combined.slice(0, 8);
    }

    if (Array.isArray(aiResult.advice) && aiResult.advice.length > 0) {
      const cleanedAdvice = aiResult.advice.filter((a) => typeof a === 'string' && a.trim().length > 4);
      if (cleanedAdvice.length > 0) {
        advice = cleanedAdvice;
        // Ensure 1930 / cybercrime.gov.in is always present for risky verdicts
        if ((finalVerdict === 'dangerous' || finalVerdict === 'suspicious') && !advice.some((a) => a.includes('1930'))) {
          advice.push(
            isTe
              ? 'సహాయం లేదా ఫిర్యాదు కోసం 1930 కు కాల్ చేయండి లేదా cybercrime.gov.in లో నివేదించండి.'
              : 'Report immediately at cybercrime.gov.in or call 1930 (especially if money or OTP was shared).'
          );
        }
      }
    }

    if (typeof aiResult.saferReply === 'string' && aiResult.saferReply.trim().length > 4) {
      saferReply = aiResult.saferReply.trim();
    }
  }

  // Build Scam Autopsy psychological tricks
  const autopsyTactics = ruleResult.tactics.map((key) => {
    const t = TACTIC_CATALOG[key];
    return {
      id: key,
      label: isTe ? t.labelTe : t.labelEn,
      explanation: isTe ? t.descTe : t.descEn,
    };
  });

  return {
    verdict: finalVerdict,
    score: finalScore,
    scamType,
    confidence,
    redFlags,
    advice,
    saferReply,
    autopsyTactics,
    signals: ruleResult,
    scanMode,
    fallbackNotice,
    analyzedAt: new Date().toISOString(),
  };
}
