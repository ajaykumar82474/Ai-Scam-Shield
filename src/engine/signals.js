import {
  BRAND_TARGETS,
  FREE_EMAIL_PROVIDERS,
  LEGITIMATE_GUARDS,
  OFFICIAL_ALLOWLIST,
  PHRASE_RULES,
  SUSPICIOUS_TLDS,
  URL_SHORTENERS,
} from './constants.js';

/**
 * Normalize whitespace while keeping rawText intact for exact quote verification.
 */
export function normalizeText(text = '') {
  return String(text)
    .replace(/\u200B|\u200C|\u200D|\uFEFF/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

/**
 * Detect English, Telugu Unicode, transliterated Telugu, or mixed text.
 */
export function detectLanguage(text) {
  const hasTeluguUnicode = /[\u0C00-\u0C7F]/.test(text);
  const translitMatches = text.match(
    /\b(cheppandi|cheyandi|avutundi|nokkandi|meeku|mee|khata|paisalu|dabbu|evariki|gelicharu|vachindi|pampandi|cheyakandi|ventane|ippude|tvaraga|kottandi|ledu)\b/gi
  );
  if (hasTeluguUnicode && /[a-zA-Z]{3,}/.test(text)) return 'mixed';
  if (hasTeluguUnicode) return 'te';
  if (translitMatches && translitMatches.length >= 1) return 'te-translit';
  return 'en';
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function deobfuscateHomoglyphs(str) {
  return str
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/4/g, 'a')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

export function isOfficialDomain(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  return OFFICIAL_ALLOWLIST.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`)
  );
}

/**
 * Extract URLs and bare domain references while excluding email addresses.
 */
export function extractUrls(rawText) {
  const found = new Set();
  // Strip emails temporarily for bare domain detection so user@sbi.co.in isn't misread
  const urlRegex = /\b(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+/gi;
  let match;
  while ((match = urlRegex.exec(rawText)) !== null) {
    const cleaned = match[0].replace(/[),.;!?]+$/, '');
    found.add(cleaned);
  }

  // Also catch bare suspicious domains like bit.ly/abc, sbi-kyc.xyz/login, 192.168.1.5/pay
  const bareDomainRegex = /(?:^|[\s(])((?:[a-z0-9-]+\.)+(?:com|in|co\.in|org|org\.in|net|xyz|top|click|tk|ml|ga|cf|gq|ly|gy|at|cc|info|online|site|icu|live|shop|vip|work|gov\.in|nic\.in|sbi)(?:\/[^\s<>"{}|\\^`[\]]*)?)/gi;
  while ((match = bareDomainRegex.exec(rawText)) !== null) {
    const startIdx = match.index + (match[0].length - match[1].length);
    const charBefore = startIdx > 0 ? rawText[startIdx - 1] : '';
    if (charBefore === '@' || charBefore === '/' || charBefore === '.') continue;
    const cleaned = match[1].replace(/[),.;!?]+$/, '');
    const alreadyCovered = [...found].some((u) => u.includes(cleaned));
    if (!alreadyCovered) {
      found.add(cleaned);
    }
  }

  // Also catch IPv4 URLs without http
  const ipRegex = /(?:^|[\s(])(\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?(?:\/[^\s<>"{}|\\^`[\]]*)?)/g;
  while ((match = ipRegex.exec(rawText)) !== null) {
    const cleaned = match[1].replace(/[),.;!?]+$/, '');
    const alreadyCovered = [...found].some((u) => u.includes(cleaned));
    if (!alreadyCovered) found.add(cleaned);
  }

  return [...found].map((raw) => analyzeUrl(raw));
}

export function analyzeUrl(raw) {
  const hasProtocol = /^https?:\/\//i.test(raw);
  const normalizedUrl = hasProtocol ? raw : `http://${raw}`;
  let protocol = hasProtocol ? raw.split('://')[0].toLowerCase() : 'none';
  let hostname = '';
  let pathname = '';
  try {
    const parsed = new URL(normalizedUrl);
    hostname = parsed.hostname.toLowerCase();
    pathname = parsed.pathname + parsed.search;
  } catch {
    hostname = raw.split('/')[0].toLowerCase();
  }

  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
  const parts = hostname.split('.').filter(Boolean);
  let tld = '';
  let domain = hostname;
  let subdomain = '';

  if (!isIp && parts.length >= 2) {
    // Handle multi-part Indian TLDs like .co.in, .gov.in, .org.in, .nic.in
    const lastTwo = parts.slice(-2).join('.');
    if (['co.in', 'gov.in', 'org.in', 'nic.in', 'ac.in', 'net.in'].includes(lastTwo) && parts.length >= 3) {
      tld = lastTwo;
      domain = parts[parts.length - 3];
      subdomain = parts.slice(0, -3).join('.');
    } else {
      tld = parts[parts.length - 1];
      domain = parts[parts.length - 2];
      subdomain = parts.slice(0, -2).join('.');
    }
  }

  const cleanHost = hostname.replace(/^www\./, '');
  const allowlisted = !isIp && isOfficialDomain(cleanHost);
  const isShortener = URL_SHORTENERS.some((s) => cleanHost === s || cleanHost.endsWith(`.${s}`));
  const suspiciousTld = !isIp && SUSPICIOUS_TLDS.includes(tld);
  const insecureHttp = protocol === 'http';

  // Detect brand impersonation or typosquatting in non-allowlisted domains
  let typosquatOf = null;
  let brandImpersonation = null;

  if (!allowlisted && !isIp) {
    const deobfDomain = deobfuscateHomoglyphs(domain);
    const deobfHost = deobfuscateHomoglyphs(cleanHost);
    const deobfFull = deobfuscateHomoglyphs(hostname + pathname);

    for (const brand of BRAND_TARGETS) {
      for (const token of brand.tokens) {
        if (token.length < 3) continue;
        // 1. Homoglyph / character-swapped typosquatting (e.g. amaz0n, sb1, paytm -> p4ytm)
        if (!typosquatOf) {
          const dist = levenshtein(deobfDomain, token);
          if (
            (token.length >= 4 && dist > 0 && dist <= 1) ||
            (cleanHost !== deobfHost && deobfHost.includes(token))
          ) {
            typosquatOf = brand.name;
          }
        }
        // 2. Exact brand token inside fake domain or subdomain (e.g. sbi-kyc.xyz, hdfcbank-secure-login...)
        if (!brandImpersonation && (cleanHost.includes(token) || deobfFull.includes(`/${token}`))) {
          brandImpersonation = brand.name;
        }
      }
      if (typosquatOf && brandImpersonation) break;
    }
  }

  const issues = [];
  if (isIp) issues.push('raw_ip');
  if (isShortener) issues.push('url_shortener');
  if (typosquatOf) issues.push('typosquatting');
  if (brandImpersonation) issues.push('brand_impersonation');
  if (suspiciousTld) issues.push('suspicious_tld');
  if (insecureHttp && !allowlisted) issues.push('insecure_http');
  if (subdomain.split('.').filter(Boolean).length >= 2 && !allowlisted) {
    issues.push('deep_subdomain');
  }

  return {
    raw,
    protocol,
    subdomain,
    domain,
    tld,
    hostname,
    path: pathname === '/' ? '' : pathname,
    isIp,
    isShortener,
    isAllowlisted: allowlisted,
    suspiciousTld,
    typosquatOf,
    brandImpersonation,
    issues,
  };
}

export function extractEmails(rawText) {
  const emailRegex = /[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  const results = [];
  let match;
  while ((match = emailRegex.exec(rawText)) !== null) {
    const raw = match[0];
    const domain = match[1].toLowerCase();
    const isFreeProvider = FREE_EMAIL_PROVIDERS.includes(domain);
    const allowlisted = isOfficialDomain(domain);
    results.push({ raw, domain, isFreeProvider, isAllowlisted: allowlisted });
  }
  return results;
}

export function extractPhones(rawText) {
  const results = [];
  const phoneRegex = /(?:\+91[\s-]?)?[6-9]\d{9}\b|\+\d{1,3}[\s-]?\d{6,12}\b/g;
  let match;
  while ((match = phoneRegex.exec(rawText)) !== null) {
    const raw = match[0];
    const digits = raw.replace(/\D/g, '');
    const isIndianMobile = (digits.length === 10 && /^[6-9]/.test(digits)) || (digits.length === 12 && digits.startsWith('91'));
    const isForeign = raw.startsWith('+') && !raw.startsWith('+91');
    results.push({ raw, digits, isIndianMobile, isForeign });
  }
  return results;
}

function addExactFlag(flags, rawText, quote, reasonEn, reasonTe, severity = 'high') {
  if (!quote || !rawText.includes(quote)) return;
  if (flags.some((f) => f.quote === quote)) return;
  flags.push({ quote, reasonEn, reasonTe, severity });
}

/**
 * Main deterministic signal extractor & rule engine (<100ms).
 */
export function runRuleEngine(rawInput, category = 'sms') {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const rawText = String(rawInput || '');
  const normalizedText = normalizeText(rawText).slice(0, 2000);
  const language = detectLanguage(normalizedText);

  const urls = extractUrls(rawText);
  const emails = extractEmails(rawText);
  const phones = extractPhones(rawText);

  const redFlags = [];
  const tacticsMap = new Set();
  let score = 18; // baseline neutral start (below suspicious threshold, above <10 skip cutoff so novel/ambiguous text reaches AI Deep Scan)

  // 1. Evaluate URLs
  let hasSuspiciousUrl = false;
  let hasAllowlistedUrl = false;

  for (const u of urls) {
    if (u.isAllowlisted) {
      hasAllowlistedUrl = true;
      score -= 18;
      continue;
    }

    if (u.isIp) {
      hasSuspiciousUrl = true;
      score += 45;
      tacticsMap.add('urgency');
      addExactFlag(
        redFlags,
        rawText,
        u.raw,
        'Uses a raw IP address instead of a real company domain name — banks and official portals never use IP links.',
        'నిజమైన వెబ్‌సైట్ పేరు బదులు నేరుగా IP అడ్రస్ ఉంది — బ్యాంకులు ఎప్పుడూ ఇలాంటి లింకులు పంపవు.'
      );
    }
    if (u.typosquatOf) {
      hasSuspiciousUrl = true;
      score += 48;
      tacticsMap.add('authority');
      addExactFlag(
        redFlags,
        rawText,
        u.raw,
        `Lookalike (typosquatted) domain imitating ${u.typosquatOf} using swapped characters or misspellings.`,
        `${u.typosquatOf} పేరును పోలిన నకిలీ అక్షరాలతో తయారు చేసిన మోసపూరిత వెబ్‌సైట్ లింక్.`
      );
    } else if (u.brandImpersonation) {
      hasSuspiciousUrl = true;
      score += 44;
      tacticsMap.add('authority');
      addExactFlag(
        redFlags,
        rawText,
        u.raw,
        `Uses the "${u.brandImpersonation}" name inside an unofficial domain (${u.hostname}).`,
        `అనధికారిక వెబ్‌సైట్ (${u.hostname}) లో "${u.brandImpersonation}" పేరును వాడి నమ్మించే ప్రయత్నం.`
      );
    }
    if (u.isShortener) {
      hasSuspiciousUrl = true;
      score += 24;
      tacticsMap.add('secrecy');
      addExactFlag(
        redFlags,
        rawText,
        u.raw,
        'Shortened link hides the real destination website so you cannot see where it leads before clicking.',
        'ఈ షార్ట్ లింక్ అసలు వెబ్‌సైట్ అడ్రస్‌ను దాచిపెడుతోంది — క్లిక్ చేయకముందు ఎక్కడికి వెళ్తుందో తెలియదు.'
      );
    }
    if (u.suspiciousTld) {
      hasSuspiciousUrl = true;
      score += 24;
      addExactFlag(
        redFlags,
        rawText,
        u.raw,
        `Uses a high-risk domain extension (.${u.tld}) commonly abused in phishing campaigns.`,
        `ఫిషింగ్ మోసాల్లో ఎక్కువగా వాడే అనుమానాస్పద డొమైన్ (.${u.tld}) ఉపయోగించబడింది.`
      );
    }
    if (!u.isAllowlisted && u.issues.length === 0) {
      // Unknown external link in an SMS/offer/website tab
      score += category === 'website' ? 14 : 12;
    }
  }

  // 2. Evaluate Brand Mentions vs Official Context
  const mentionedBrands = [];
  for (const brand of BRAND_TARGETS) {
    const brandRegex = new RegExp(`\\b(${brand.tokens.join('|')})\\b`, 'i');
    const m = rawText.match(brandRegex);
    if (m) {
      mentionedBrands.push(brand.name);
      // Brand mentioned + free email provider
      for (const em of emails) {
        if (em.isFreeProvider) {
          score += 32;
          tacticsMap.add('authority');
          addExactFlag(
            redFlags,
            rawText,
            em.raw,
            `Claims to represent ${brand.name} but uses a free public email address (${em.domain}).`,
            `${brand.name} పేరుతో ఉండి, ఉచిత పబ్లిక్ ఈమెయిల్ (${em.domain}) ఉపయోగిస్తోంది.`
          );
        }
      }
    }
  }

  // 3. Evaluate Phrase Rules
  const matchedPhrases = [];
  for (const rule of PHRASE_RULES) {
    const m = rawText.match(rule.regex);
    if (m) {
      matchedPhrases.push(rule.id);
      score += rule.weight;
      if (rule.tactic) tacticsMap.add(rule.tactic);
      addExactFlag(redFlags, rawText, m[0], rule.reasonEn, rule.reasonTe);
    }
  }

  // 4. Evaluate Phone Numbers in Support/KYC/Authority contexts
  const hasFinancialOrAuthorityContext =
    mentionedBrands.length > 0 ||
    matchedPhrases.some((p) =>
      ['kyc_suspension', 'authority_impersonation', 'electricity_bill_threat', 'lottery_prize', 'otp_request'].includes(p)
    );

  for (const ph of phones) {
    if (ph.isForeign && hasFinancialOrAuthorityContext) {
      score += 28;
      tacticsMap.add('authority');
      addExactFlag(
        redFlags,
        rawText,
        ph.raw,
        'Foreign phone number used in an Indian banking, courier, or government context.',
        'భారతీయ బ్యాంక్ లేదా ప్రభుత్వ సందేశంలో విదేశీ ఫోన్ నంబర్ ఉంది.'
      );
    } else if (
      ph.isIndianMobile &&
      hasFinancialOrAuthorityContext &&
      /\b(call|contact|helpline|customer\s*care|officer|whatsapp)\b/i.test(rawText)
    ) {
      score += 24;
      tacticsMap.add('authority');
      addExactFlag(
        redFlags,
        rawText,
        ph.raw,
        'Asks you to call or WhatsApp a personal 10-digit mobile number posing as official customer care.',
        'అధికారిక కస్టమర్ కేర్ లాగా వ్యక్తిగత 10-అంకెల మొబైల్ నంబర్‌కు కాల్/వాట్సాప్ చేయమని అడుగుతోంది.'
      );
    }
  }

  // 5. Evaluate Email free-provider mismatch for official-looking requests
  if (category === 'email' && emails.some((e) => e.isFreeProvider) && matchedPhrases.length > 0) {
    const freeEm = emails.find((e) => e.isFreeProvider);
    score += 18;
    addExactFlag(
      redFlags,
      rawText,
      freeEm.raw,
      `Official notice sent from a free personal email domain (${freeEm.domain}) rather than an organization domain.`,
      `అధికారిక నోటీసు కంపెనీ డొమైన్ కాకుండా ఉచిత ఈమెయిల్ (${freeEm.domain}) నుండి వచ్చింది.`
    );
  }

  // 6. Legitimate Defensive Guards (prevent false positives on real bank alerts & "Never share OTP")
  const matchedGuards = [];
  for (const guard of LEGITIMATE_GUARDS) {
    if (guard.regex.test(rawText)) {
      matchedGuards.push(guard.id);
    }
  }

  if (matchedGuards.length > 0 && !hasSuspiciousUrl) {
    // Only apply strong negative offset when there is no malicious link or personal mobile scam call-to-action
    const hasFraudCallNumber = redFlags.some((f) => f.reasonEn.includes('personal 10-digit'));
    if (!hasFraudCallNumber) {
      for (const guard of LEGITIMATE_GUARDS) {
        if (guard.regex.test(rawText)) {
          score += guard.weight;
        }
      }
    }
  }

  // If allowlisted official domain is present and NO suspicious URLs or high-risk scam triggers
  if (hasAllowlistedUrl && !hasSuspiciousUrl && matchedPhrases.length === 0) {
    score -= 15;
  }

  // Clamp score
  const ruleScore = Math.max(2, Math.min(99, Math.round(score)));

  // Determine verdict
  let ruleVerdict = 'safe';
  if (normalizedText.length < 8 && urls.length === 0) {
    ruleVerdict = 'uncertain';
  } else if (ruleScore >= 65) {
    ruleVerdict = 'dangerous';
  } else if (ruleScore >= 32) {
    ruleVerdict = 'suspicious';
  }

  // Guess scam type
  let scamTypeGuess = 'Suspicious Content';
  if (ruleVerdict === 'safe') scamTypeGuess = 'Legitimate / Safe Message';
  else if (ruleVerdict === 'uncertain') scamTypeGuess = 'Insufficient Context';
  else if (matchedPhrases.includes('authority_impersonation')) scamTypeGuess = 'Authority / Digital Arrest Impersonation';
  else if (matchedPhrases.includes('fake_job_task')) scamTypeGuess = 'Fake Part-Time Job / Task Scam';
  else if (matchedPhrases.includes('lottery_prize') || matchedPhrases.includes('fee_for_reward')) scamTypeGuess = 'Fake Lottery / Prize Advance-Fee Scam';
  else if (matchedPhrases.includes('kyc_suspension') || matchedPhrases.includes('otp_request')) scamTypeGuess = 'Banking / KYC Phishing';
  else if (hasSuspiciousUrl || category === 'website') scamTypeGuess = 'Fraudulent / Lookalike Website';
  else if (category === 'call') scamTypeGuess = 'Voice / Chat Social Engineering';

  const confidence =
    ruleScore >= 80 || ruleScore <= 15
      ? 'high'
      : ruleScore >= 55 || ruleScore <= 28
        ? 'medium'
        : 'low';

  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    normalizedText,
    language,
    category,
    urls,
    emails,
    phones,
    mentionedBrands,
    matchedPhrases,
    matchedGuards,
    hasAllowlistedUrl,
    hasSuspiciousUrl,
    redFlags,
    tactics: [...tacticsMap],
    ruleScore,
    ruleVerdict,
    confidence,
    scamTypeGuess,
    latencyMs: Math.max(1, Math.round(t1 - t0)),
  };
}
