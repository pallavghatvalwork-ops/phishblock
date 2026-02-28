/**
 * PhishBlock AI Analyzer Engine
 * ==============================
 * Core analysis module for detecting phishing emails, scam messages, and malicious URLs.
 * Uses rule-based NLP with weighted scoring to produce threat levels and risk scores.
 */

// ─── Phishing keyword dictionaries ──────────────────────────────────────

const URGENCY_WORDS = [
  'urgent', 'immediately', 'right away', 'act now', 'expires',
  'suspended', 'limited time', 'deadline', 'hurry', 'last chance',
  'warning', 'alert', 'attention', 'important', 'critical',
  'emergency', 'asap', 'right now', 'within 24 hours', 'within 48 hours',
  "don't delay", 'final notice', 'final warning', 'account will be closed',
  'action required', 'response required', 'verify immediately',
];

const FINANCIAL_WORDS = [
  'credit card', 'bank account', 'wire transfer', 'bitcoin',
  'payment', 'invoice', 'refund', 'prize', 'lottery', 'winner',
  'inheritance', 'million dollars', 'free money', 'cash',
  'investment', 'profit', 'earnings', 'commission', 'fee',
  'transaction', 'billing', 'outstanding balance', 'overdue',
];

const ACTION_PHRASES = [
  'click here', 'click below', 'click the link', 'click this',
  'verify your', 'confirm your', 'update your', 'validate your',
  'enter your password', 'enter your credentials', 'log in now',
  'sign in immediately', 'reset your password', 'unlock your account',
  'download attachment', 'open attachment', 'see attached',
  'fill out the form', 'submit your details', 'provide your',
];

const THREAT_PHRASES = [
  'your account has been compromised', 'unauthorized access',
  'suspicious activity', 'security breach', 'identity theft',
  'account suspended', 'account locked', 'account terminated',
  'legal action', 'law enforcement', 'arrest warrant',
  'court order', 'irs', 'tax fraud', 'penalty',
];

const IMPERSONATION_DOMAINS = [
  'paypal', 'amazon', 'apple', 'microsoft', 'google', 'facebook',
  'netflix', 'instagram', 'twitter', 'linkedin', 'dropbox',
  'wells fargo', 'chase', 'bank of america', 'citibank',
  'hdfc', 'icici', 'sbi', 'axis bank', 'paytm', 'phonepe',
];

const FREE_EMAIL_PROVIDERS = [
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
  'aol.com', 'mail.com', 'protonmail.com', 'yandex.com',
  'zoho.com', 'icloud.com', 'gmx.com',
];

const SUSPICIOUS_TLDS = [
  '.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.club',
  '.work', '.date', '.racing', '.win', '.bid', '.stream',
  '.click', '.link', '.info', '.buzz', '.surf', '.icu',
];

const LEGITIMATE_DOMAINS = [
  'google.com', 'gmail.com', 'youtube.com', 'facebook.com',
  'amazon.com', 'apple.com', 'microsoft.com', 'linkedin.com',
  'twitter.com', 'x.com', 'instagram.com', 'wikipedia.org',
  'github.com', 'stackoverflow.com', 'netflix.com', 'paypal.com',
  'reddit.com', 'whatsapp.com', 'zoom.us', 'dropbox.com',
  'medium.com', 'quora.com', 'bbc.com', 'cnn.com',
  'flipkart.com', 'paytm.com', 'sbi.co.in', 'hdfcbank.com',
  'icicibank.com', 'gov.in', 'nic.in',
];


// ─── Helper functions ───────────────────────────────────────────────────

function countMatches(text, wordList) {
  const textLower = text.toLowerCase();
  const matches = [];
  for (const word of wordList) {
    if (textLower.includes(word.toLowerCase())) {
      matches.push(word);
    }
  }
  return matches;
}

function extractUrls(text) {
  const urlPattern = /https?:\/\/[^\s<>"')\]]+|www\.[^\s<>"')\]]+/gi;
  return text.match(urlPattern) || [];
}

function extractEmailAddresses(text) {
  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
  return text.match(emailPattern) || [];
}

function checkHomograph(domain) {
  const substitutions = {
    '0': 'o', '1': 'l', '3': 'e', '4': 'a', '5': 's',
    '8': 'b', '@': 'a', '!': 'i', '$': 's',
  };
  let normalized = domain.toLowerCase();
  for (const [char, replacement] of Object.entries(substitutions)) {
    normalized = normalized.split(char).join(replacement);
  }
  for (const legit of IMPERSONATION_DOMAINS) {
    if (normalized.includes(legit) && !domain.toLowerCase().includes(legit)) {
      return legit;
    }
  }
  return null;
}

function getThreatLevel(score) {
  if (score <= 33) return 'Low';
  if (score <= 66) return 'Medium';
  return 'High';
}


// ─── Single URL analysis ────────────────────────────────────────────────

function analyzeSingleUrl(urlString) {
  const issues = [];

  if (!urlString.startsWith('http://') && !urlString.startsWith('https://')) {
    urlString = 'http://' + urlString;
  }

  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    issues.push('Unable to parse URL — malformed');
    return issues;
  }

  const domain = parsed.hostname.toLowerCase();
  const path = parsed.pathname.toLowerCase();

  // 1. IP address instead of domain
  if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(domain)) {
    issues.push('URL uses an IP address instead of a domain name');
  }

  // 2. Suspicious TLDs
  for (const tld of SUSPICIOUS_TLDS) {
    if (domain.endsWith(tld.replace('.', ''))) {
      issues.push(`Suspicious top-level domain (${tld})`);
      break;
    }
  }

  // 3. Excessive subdomains
  const subdomainCount = domain.split('.').length - 1;
  if (subdomainCount > 3) {
    issues.push(`Excessive subdomains (${subdomainCount} levels)`);
  }

  // 4. Homograph attacks
  const impersonated = checkHomograph(domain);
  if (impersonated) {
    issues.push(`Possible impersonation of "${impersonated}" using character substitution`);
  }

  // 5. Very long URLs
  if (urlString.length > 200) {
    issues.push('Unusually long URL — may be obfuscating the true destination');
  }

  // 6. @ symbol in URL
  if (parsed.username || urlString.includes('@')) {
    issues.push('URL contains @ symbol — may redirect to a different domain');
  }

  // 7. HTTP without HTTPS
  if (parsed.protocol === 'http:') {
    issues.push('URL uses insecure HTTP — no encryption');
  }

  // 8. Suspicious path keywords
  const suspiciousPaths = ['login', 'signin', 'verify', 'secure', 'account', 'update', 'confirm', 'banking'];
  for (const keyword of suspiciousPaths) {
    if (path.includes(keyword)) {
      issues.push(`URL path contains suspicious keyword: "${keyword}"`);
      break;
    }
  }

  // 9. URL shorteners
  const shorteners = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'rebrand.ly'];
  for (const shortener of shorteners) {
    if (domain.includes(shortener)) {
      issues.push(`URL uses a URL shortener (${shortener}) — hiding true destination`);
      break;
    }
  }

  return issues;
}


// ─── Email Analyzer ─────────────────────────────────────────────────────

function analyzeEmail(emailContent) {
  if (!emailContent || !emailContent.trim()) {
    return {
      risk_score: 0,
      threat_level: 'Low',
      findings: [],
      recommendations: ['No content provided to analyze.'],
      details: {},
    };
  }

  const findings = [];
  const scoreComponents = {};
  const text = emailContent.trim();

  // 1. Urgency analysis
  const urgencyMatches = countMatches(text, URGENCY_WORDS);
  if (urgencyMatches.length > 0) {
    const urgencyScore = Math.min(urgencyMatches.length * 8, 25);
    scoreComponents.urgency = urgencyScore;
    findings.push({
      category: 'Urgency Tactics',
      severity: urgencyMatches.length >= 3 ? 'high' : 'medium',
      description: `Detected ${urgencyMatches.length} urgency keywords/phrases`,
      matches: urgencyMatches.slice(0, 5),
    });
  }

  // 2. Financial keywords
  const financialMatches = countMatches(text, FINANCIAL_WORDS);
  if (financialMatches.length > 0) {
    const financialScore = Math.min(financialMatches.length * 7, 20);
    scoreComponents.financial = financialScore;
    findings.push({
      category: 'Financial Lures',
      severity: financialMatches.length >= 3 ? 'high' : 'medium',
      description: `Detected ${financialMatches.length} financial terms commonly used in scams`,
      matches: financialMatches.slice(0, 5),
    });
  }

  // 3. Action phrases
  const actionMatches = countMatches(text, ACTION_PHRASES);
  if (actionMatches.length > 0) {
    const actionScore = Math.min(actionMatches.length * 10, 25);
    scoreComponents.action_phrases = actionScore;
    findings.push({
      category: 'Suspicious Calls to Action',
      severity: actionMatches.length >= 2 ? 'high' : 'medium',
      description: `Detected ${actionMatches.length} aggressive call-to-action phrases`,
      matches: actionMatches.slice(0, 5),
    });
  }

  // 4. Threat phrases
  const threatMatches = countMatches(text, THREAT_PHRASES);
  if (threatMatches.length > 0) {
    const threatScore = Math.min(threatMatches.length * 12, 25);
    scoreComponents.threats = threatScore;
    findings.push({
      category: 'Threat / Fear Tactics',
      severity: 'high',
      description: `Detected ${threatMatches.length} fear-inducing phrases`,
      matches: threatMatches.slice(0, 5),
    });
  }

  // 5. URL analysis within email
  const urls = extractUrls(text);
  const suspiciousUrls = [];
  for (const url of urls) {
    const urlIssues = analyzeSingleUrl(url);
    if (urlIssues.length > 0) {
      suspiciousUrls.push({ url, issues: urlIssues });
    }
  }

  if (suspiciousUrls.length > 0) {
    const urlScore = Math.min(suspiciousUrls.length * 15, 30);
    scoreComponents.suspicious_urls = urlScore;
    findings.push({
      category: 'Suspicious URLs',
      severity: 'high',
      description: `Detected ${suspiciousUrls.length} suspicious URLs in the email`,
      matches: suspiciousUrls.slice(0, 3).map(u => u.url),
    });
  }

  // 6. Sender domain analysis
  const emailsFound = extractEmailAddresses(text);
  for (const email of emailsFound) {
    const domain = email.split('@')[1]?.toLowerCase() || '';
    if (FREE_EMAIL_PROVIDERS.includes(domain)) {
      scoreComponents.free_email = 10;
      findings.push({
        category: 'Suspicious Sender',
        severity: 'medium',
        description: `Email from free provider (${domain}) — legitimate organizations use corporate domains`,
        matches: [email],
      });
      break;
    }
  }

  // 7. Brand impersonation
  for (const brand of IMPERSONATION_DOMAINS) {
    if (text.toLowerCase().includes(brand.toLowerCase())) {
      let hasLegitDomain = false;
      for (const email of emailsFound) {
        const d = email.split('@')[1]?.toLowerCase() || '';
        if (d.includes(brand.toLowerCase())) {
          hasLegitDomain = true;
        }
      }
      if (!hasLegitDomain && emailsFound.length > 0) {
        scoreComponents.impersonation = 15;
        findings.push({
          category: 'Brand Impersonation',
          severity: 'high',
          description: `References "${brand}" but sender domain doesn't match`,
          matches: [brand],
        });
        break;
      }
    }
  }

  // 8. Excessive caps / exclamation marks
  const capsCount = (text.match(/[A-Z]/g) || []).length;
  const capsRatio = capsCount / Math.max(text.length, 1);
  const exclamationCount = (text.match(/!/g) || []).length;
  if (capsRatio > 0.3 || exclamationCount > 5) {
    scoreComponents.formatting = 8;
    findings.push({
      category: 'Suspicious Formatting',
      severity: 'low',
      description: 'Excessive use of capital letters or exclamation marks',
      matches: [],
    });
  }

  // Calculate total risk score
  const rawScore = Object.values(scoreComponents).reduce((a, b) => a + b, 0);
  const riskScore = Math.min(Math.round(rawScore), 100);
  const threatLevel = getThreatLevel(riskScore);

  const recommendations = generateEmailRecommendations(findings, threatLevel);

  return {
    risk_score: riskScore,
    threat_level: threatLevel,
    findings,
    recommendations,
    details: scoreComponents,
    scan_type: 'email',
  };
}


// ─── URL Scanner ────────────────────────────────────────────────────────

function scanUrl(urlString) {
  if (!urlString || !urlString.trim()) {
    return {
      risk_score: 0,
      threat_level: 'Low',
      findings: [],
      recommendations: ['No URL provided to scan.'],
      url_info: {},
    };
  }

  urlString = urlString.trim();
  let analysisUrl = urlString;
  if (!analysisUrl.startsWith('http://') && !analysisUrl.startsWith('https://')) {
    analysisUrl = 'http://' + analysisUrl;
  }

  let parsed;
  try {
    parsed = new URL(analysisUrl);
  } catch {
    return {
      risk_score: 75,
      threat_level: 'High',
      findings: [{
        category: 'Malformed URL', severity: 'high',
        description: 'Unable to parse the URL', matches: [urlString],
      }],
      recommendations: ['This URL is malformed and should not be visited.'],
      url_info: { original: urlString },
    };
  }

  const domain = parsed.hostname.toLowerCase();

  // Check if legitimate
  let isLegitimate = false;
  for (const legit of LEGITIMATE_DOMAINS) {
    if (domain === legit || domain.endsWith('.' + legit)) {
      isLegitimate = true;
      break;
    }
  }

  const issues = analyzeSingleUrl(urlString);

  if (isLegitimate && issues.length === 0) {
    return {
      risk_score: 5,
      threat_level: 'Low',
      findings: [{
        category: 'Known Domain', severity: 'low',
        description: `"${domain}" is a recognized legitimate domain`,
        matches: [domain],
      }],
      recommendations: [
        'This URL appears to be from a legitimate, well-known domain.',
        'Always verify the full URL path for any unexpected parameters.',
      ],
      url_info: { original: urlString, domain, scheme: parsed.protocol.replace(':', ''), path: parsed.pathname },
      scan_type: 'url',
    };
  }

  const findings = [];
  const scoreComponents = {};

  for (const issue of issues) {
    let severity = 'high';
    let scoreVal = 15;

    if (issue.includes('insecure HTTP')) { severity = 'low'; scoreVal = 5; }
    else if (issue.includes('long URL')) { severity = 'medium'; scoreVal = 8; }
    else if (issue.includes('impersonation')) { severity = 'high'; scoreVal = 25; }
    else if (issue.includes('IP address')) { severity = 'high'; scoreVal = 20; }
    else if (issue.includes('Suspicious top-level')) { severity = 'high'; scoreVal = 18; }
    else if (issue.includes('shortener')) { severity = 'medium'; scoreVal = 10; }

    findings.push({
      category: 'URL Analysis', severity,
      description: issue, matches: [urlString],
    });
    scoreComponents[issue.substring(0, 30)] = scoreVal;
  }

  const rawScore = Object.values(scoreComponents).reduce((a, b) => a + b, 0);
  const riskScore = Math.min(Math.round(rawScore), 100);
  const threatLevel = getThreatLevel(riskScore);
  const recommendations = generateUrlRecommendations(findings, threatLevel);

  return {
    risk_score: riskScore,
    threat_level: threatLevel,
    findings,
    recommendations,
    url_info: { original: urlString, domain, scheme: parsed.protocol.replace(':', ''), path: parsed.pathname },
    scan_type: 'url',
  };
}


// ─── Recommendation generators ──────────────────────────────────────────

function generateEmailRecommendations(findings, threatLevel) {
  const recommendations = [];

  if (threatLevel === 'High') {
    recommendations.push('⛔ This email shows strong indicators of a phishing attempt. Do NOT click any links or download attachments.');
    recommendations.push('🗑️ Mark this email as spam/phishing and delete it immediately.');
    recommendations.push('🔒 If you already clicked a link, change your passwords immediately and enable 2FA.');
  } else if (threatLevel === 'Medium') {
    recommendations.push('⚠️ This email contains some suspicious elements. Exercise caution.');
    recommendations.push('🔍 Verify the sender by contacting the organization directly through their official website.');
  } else {
    recommendations.push('✅ This email appears relatively safe, but always stay vigilant.');
  }

  const categories = findings.map(f => f.category);
  if (categories.includes('Urgency Tactics'))
    recommendations.push('🕐 Legitimate organizations rarely pressure you to act immediately.');
  if (categories.includes('Financial Lures'))
    recommendations.push('💰 Never share financial information via email.');
  if (categories.includes('Suspicious URLs'))
    recommendations.push('🔗 Hover over links to check the actual URL before clicking.');
  if (categories.includes('Brand Impersonation'))
    recommendations.push('🏢 Go directly to the official website instead of clicking email links.');
  if (categories.includes('Suspicious Sender'))
    recommendations.push('📧 Legitimate companies use their own email domains, not free providers.');

  return recommendations;
}

function generateUrlRecommendations(findings, threatLevel) {
  const recommendations = [];

  if (threatLevel === 'High') {
    recommendations.push('⛔ Do NOT visit this URL. It shows strong indicators of being malicious.');
    recommendations.push('🛡️ If you already visited this URL, run a virus scan and change any passwords you entered.');
  } else if (threatLevel === 'Medium') {
    recommendations.push('⚠️ This URL has some suspicious characteristics. Proceed with caution.');
    recommendations.push('🔍 Verify the domain independently before entering any personal information.');
  } else {
    recommendations.push('✅ This URL appears relatively safe, but always verify before entering sensitive data.');
  }

  recommendations.push('🔒 Always look for HTTPS and a valid certificate before entering personal data.');
  recommendations.push('🏠 When in doubt, navigate directly to websites by typing the address yourself.');

  return recommendations;
}


module.exports = { analyzeEmail, scanUrl };
