// Rule-based message analyzer. Every score point comes from a named, explainable rule.
// This is HEURISTIC analysis in the browser. It does not verify any threat with live intelligence.
import { inspectUrl, diminish, levelFor, SHORTENERS } from './urlInspector.js'

export const CATEGORIES = {
  urgency: { label: 'Urgency & pressure', color: 'warn' },
  credentials: { label: 'Sensitive info request', color: 'danger' },
  payment: { label: 'Payment instruction', color: 'danger' },
  impersonation: { label: 'Impersonation', color: 'danger' },
  reward: { label: 'Too-good-to-be-true offer', color: 'warn' },
  threat: { label: 'Threat / fear', color: 'warn' },
  link: { label: 'Link risk', color: 'danger' },
  contact: { label: 'Off-platform contact', color: 'warn' },
  style: { label: 'Writing style', color: 'warn' },
}

// Each rule: id, category, weight (0-100 risk contribution), regex (global, case-insensitive), title, why, advice
export const RULES = [
  // --- Sensitive information ---
  { id: 'otp-request', negatable: true, category: 'credentials', weight: 55, title: 'Asks for an OTP',
    re: /(share|send|tell|give|forward|provide|enter|reply with|confirm)\b[^.\n]{0,40}\b(otp|one[- ]time (password|pin)|verification code|6[- ]digit code)|\b(otp|verification code)\b[^.\n]{0,25}\b(share|send|tell|give|required|needed)/gi,
    why: 'An OTP is a key that authorises a transaction or login. No genuine bank, wallet, delivery company or recruiter will ever ask you to share it, even their own staff.',
    advice: 'Never share an OTP with anyone. If you received an OTP you did not request, someone may be trying to access your account.' },
  { id: 'pin-pass', negatable: true, category: 'credentials', weight: 55, title: 'Asks for PIN, password, CVV or card details',
    re: /(share|send|enter|provide|confirm|update|verify)\b[^.\n]{0,40}\b(upi[- ]?pin|atm pin|pin\b|mpin|password|passcode|cvv|card (number|details)|net ?banking (id|password|login)|expiry date)/gi,
    why: 'Your PIN, password and CVV are only ever typed into the official app or website by you. Any request to send them over message or phone is a scam signal.',
    advice: 'Do not share PINs, passwords or CVV. Contact your bank using the number printed on your card or on its official website.' },
  { id: 'aadhaar-pan', negatable: true, category: 'credentials', weight: 30, title: 'Asks for Aadhaar / PAN / ID documents',
    re: /(aadhaar|aadhar|pan (card|number)|passport|voter id|driving licen[cs]e)[^.\n]{0,40}(send|share|upload|submit|update|verify)|(send|share|upload|submit|update|verify)[^.\n]{0,40}(aadhaar|aadhar|pan (card|number)|passport)/gi,
    why: 'Identity documents are used for loan fraud, SIM swaps and fake accounts. Unsolicited requests for them are a common first step of identity theft.',
    advice: 'Only submit ID documents on official portals you opened yourself, never through chat or email links.' },
  { id: 'kyc', negatable: true, category: 'impersonation', weight: 28, title: 'KYC / account-update pretext',
    re: /\b(kyc|re-?kyc|e-?kyc)\b[^.\n]{0,60}\b(expire|expired|pending|update|verify|incomplete|suspend|block)/gi,
    why: 'Fake "KYC pending" alerts are one of the most reported banking scams in India. Banks do not block accounts through an SMS link.',
    advice: 'Visit your bank branch or open the official app directly to check KYC status.' },

  // --- Payment ---
  { id: 'pay-request', category: 'payment', weight: 40, title: 'Asks you to pay or transfer money',
    re: /\b(pay|transfer|deposit|send)\b[^.\n]{0,30}(₹|rs\.?|inr)\s?\d|(₹|rs\.?|inr)\s?[\d,]+[^.\n]{0,40}\b(fee|charge|deposit|registration|processing|refundable|security|insurance|tax|customs|clearance)/gi,
    why: 'Genuine jobs, scholarships and prizes do not ask you to pay first. An up-front "small fee" is how advance-fee scams work.',
    advice: 'Do not pay any fee to receive a job, scholarship, prize or refund.' },
  { id: 'upi-collect', negatable: true, category: 'payment', weight: 42, title: 'UPI collect / scan-to-receive trick',
    re: /(scan (this |the )?qr|accept (the )?(collect|payment) request|approve (the )?request|enter (your )?upi pin to (receive|get|claim)|upi pin[^.\n]{0,40}(receive|refund|credit))/gi,
    why: 'You never need to enter a UPI PIN or scan a QR code to RECEIVE money. PIN entry always means money is leaving your account.',
    advice: 'Decline unexpected collect requests. Remember: PIN = paying out, never receiving.' },
  { id: 'upi-id', category: 'payment', weight: 14, title: 'Includes a UPI ID / account to pay',
    re: /\b[a-z0-9._-]{2,}@(ybl|ibl|axl|okaxis|oksbi|okhdfcbank|okicici|paytm|apl|upi|sbi|hdfcbank|icici|axisbank)\b/gi,
    why: 'A message that hands you a UPI ID to send money to is steering you into a payment you did not initiate.',
    advice: 'Verify the name shown by your UPI app against the person or company you actually know before paying.' },
  { id: 'crypto', category: 'payment', weight: 22, title: 'Cryptocurrency / gift-card payment',
    re: /\b(bitcoin|btc|usdt|crypto|google play (gift )?card|amazon (gift )?(card|voucher)|itunes card)\b/gi,
    why: 'Scammers ask for crypto and gift cards because they are fast, hard to reverse and hard to trace.',
    advice: 'No genuine authority or employer will ask for payment in gift cards or crypto.' },

  // --- Urgency ---
  { id: 'urgent', category: 'urgency', weight: 22, title: 'Artificial urgency',
    re: /\b(urgent(ly)?|immediately|right now|asap|within (\d+|one|two|24|48) ?(hours?|hrs?|mins?|minutes?)|last (chance|date|day)|expires? (today|soon|tonight)|act (now|fast)|hurry|don'?t (delay|ignore|miss)|today only|final (notice|warning|reminder))\b/gi,
    why: 'Scammers rush you so you act before you think. Real organisations give clear timelines and official channels.',
    advice: 'Pause. A genuine matter will still be there after you verify it through an official channel.' },
  { id: 'consequence', category: 'threat', weight: 30, title: 'Threat of blocking, arrest or penalty',
    re: /\b(account|card|sim|number|upi|wallet|service)\b[^.\n]{0,30}\b(will be|shall be|has been|is being)\b[^.\n]{0,15}\b(blocked|suspended|frozen|deactivated|closed|disconnected|cancelled|terminated)|\b(legal action|arrest|police case|fir|court notice|warrant|penalty|fine|cbi|customs|narcotics|digital arrest)\b/gi,
    why: 'Fear is a pressure lever. "Digital arrest" calls, fake police/CBI/customs notices and blocking threats are designed to make you comply.',
    advice: 'No agency arrests or fines people over chat or video call, and none ask for money to "settle" a case. Hang up and call the official number.' },

  // --- Rewards ---
  { id: 'prize', category: 'reward', weight: 32, title: 'Prize, lottery or free-gift claim',
    re: /\b(congratulations?|you (have )?(won|been selected|are selected|are eligible)|lucky (draw|winner)|lottery|jackpot|claim (your )?(prize|reward|gift|bonus)|free (iphone|gift|recharge|data|laptop)|cashback of|reward points? (expire|worth))\b/gi,
    why: 'Unexpected winnings for contests you did not enter are a staple of advance-fee and phishing scams.',
    advice: 'If you did not enter, you did not win. Ignore and block.' },
  { id: 'job-too-good', category: 'reward', weight: 30, title: 'Unrealistic job / earning promise',
    re: /\b(work from home|part[- ]time)\b[^.\n]{0,80}(₹|rs\.?)\s?[\d,]{4,}|earn\s*(₹|rs\.?)?\s?[\d,]{4,}\s*(per|a|\/)\s*(day|daily|hour|week)|(no (experience|interview|skills?) (needed|required))|(like|rate|subscribe)[^.\n]{0,40}(earn|task|commission)|task[- ]based (job|income)|guaranteed (job|placement|income|returns?)|double your money|100% (returns?|profit|placement)/gi,
    why: 'High pay for trivial work and no interview is the hook of task/"like and earn" scams and fake recruiters.',
    advice: 'Research the company on its official website and LinkedIn. Real employers do not charge you to hire you.' },
  { id: 'internship-fee', category: 'payment', weight: 36, title: 'Internship / scholarship needs a fee or "refundable deposit"',
    re: /\b(internship|scholarship|offer letter|placement|training kit|laptop|id card|registration)\b[^.\n]{0,70}\b(fee|deposit|charges?|payment|pay)\b|\b(refundable|security) (deposit|amount|fee)\b/gi,
    why: 'Legitimate internships and scholarships do not require you to pay. "Refundable" deposits are rarely refunded.',
    advice: 'Check the opportunity with your college placement cell or the official portal (e.g. scholarships.gov.in).' },

  // --- Impersonation ---
  { id: 'authority', category: 'impersonation', weight: 12, title: 'Claims to be a bank, government body or courier',
    re: /\b(rbi|reserve bank|sbi|hdfc|icici|axis bank|kotak|paytm|phonepe|google pay|npci|income tax|it department|uidai|aadhaar|trai|dot|telecom department|customs|cbi|police|cyber (cell|crime)|india post|bluedart|fedex|dhl|delhivery|amazon|flipkart|irctc|electricity board|bses|nsdl|epfo|ministry)\b/gi,
    why: 'Scams borrow the name of trusted institutions. A name in a message is not proof of identity because anyone can type it.',
    advice: 'Verify by contacting the organisation through its official app, website or number, not details in the message.',
    // lower weight when it is only a brand mention; boosted by combination bonuses
  },
  { id: 'sender-claim', category: 'impersonation', weight: 20, title: 'Unverified sender claiming authority',
    re: /\b(this is|i am|i'?m|we are|from)\b[^.\n]{0,20}\b(customer care|customer support|bank (manager|officer)|hr (manager|team|executive)|recruiter|officer|inspector|executive|support team|helpdesk|relationship manager)\b/gi,
    why: 'Titles such as "bank manager" or "HR team" cost nothing to claim.',
    advice: 'Call the organisation back on its published number. Do not use a number from the message.' },
  { id: 'family-emergency', category: 'impersonation', weight: 38, title: '"Hi Mum/Dad" or family-emergency pretext',
    re: /\b(hi|hello) (mum|mom|dad|papa|mummy|beta)\b|\b(new number|lost my phone|phone (is )?(broken|damaged))\b[^.\n]{0,60}\b(send|transfer|pay|need)\b|\bi'?m (in|stuck|arrested|hospital)[^.\n]{0,50}(send|transfer|need money)/gi,
    why: 'Fraudsters pretend to be a relative on a "new number" and ask for urgent money.',
    advice: 'Call the family member on their old number to confirm before sending anything.' },

  // --- Contact ---
  { id: 'offplatform', category: 'contact', weight: 18, title: 'Pushes you to move to WhatsApp / Telegram',
    re: /\b(contact|message|text|chat|join|dm|reach|whatsapp|add us)\b[^.\n]{0,40}\b(whatsapp|telegram|signal)\b|t\.me\/[a-z0-9_]+|wa\.me\/\d+|chat\.whatsapp\.com/gi,
    why: 'Recruiters and "officials" who push chat on private apps avoid the audit trail of official channels.',
    advice: 'Continue only through the official website, company email domain or app.' },
  { id: 'callback', category: 'contact', weight: 14, title: 'Asks you to call an unknown number',
    re: /\b(call|dial|contact)\b[^.\n]{0,25}(\+?91[\s-]?)?[6-9]\d{9}\b|\b(toll[- ]?free|helpline)\b[^.\n]{0,15}(\+?91[\s-]?)?[6-9]\d{9}/gi,
    why: 'A number inside a suspicious message is controlled by the sender.',
    advice: 'Look up the official number yourself.' },
  { id: 'remote-app', negatable: true, category: 'credentials', weight: 45, title: 'Asks you to install a remote-access app',
    re: /\b(anydesk|teamviewer|quicksupport|rustdesk|ammyy|screen ?share|remote (access|support)|install (this )?(app|apk))\b/gi,
    why: 'Remote-access apps give a stranger live control of your phone, including banking apps.',
    advice: 'Never install an app or APK sent by message. Uninstall it and call your bank if you already did.' },

  // --- Style ---
  { id: 'caps', category: 'style', weight: 6, title: 'Excessive capital letters / exclamation marks',
    test: (t) => { const w = t.match(/\b[A-Z]{4,}\b/g) || []; return w.length >= 3 ? w.slice(0, 3) : (t.match(/!{2,}/g) || []) },
    why: 'Shouting text is used to create alarm.', advice: 'Treat dramatic formatting as a reason to slow down.' },
  { id: 'no-name', category: 'style', weight: 8, title: 'Generic greeting (no name)',
    re: /\b(dear (customer|user|valued customer|account holder|sir\/madam|applicant|candidate|student|beneficiary)|valued customer)\b/gi,
    why: 'Mass-sent scams rarely use your real name. Banks usually address you by name.', advice: 'Cross-check with official communication.' },
  { id: 'hinglish-money', category: 'credentials', weight: 50, title: 'Hindi / Hinglish money or OTP request',
    re: /\b(otp|pin)\b[^.\n]{0,25}\b(bhej(o|iye|na)?|batao|bataiye|de(do|dijiye)?|share karo|daalo)|\bpaisa\b[^.\n]{0,30}\b(bhej(o|iye)|transfer karo|jama karo)|apna (otp|pin|password)\b|account (band|block) ho (jayega|jaega)/gi,
    why: 'The same OTP/PIN/payment tricks are used in Hindi and Hinglish.', advice: 'The rule is language-independent. Never share OTP/PIN.' },
]

const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"')]+|(?:[a-z0-9-]+\.)+(?:com|in|net|org|co|xyz|top|click|link|icu|info|me|app|live|shop|site|online|club|vip|cc|ly|gl|to|us|tk|ml|ga|cf|gq|support|work)(?:\/[^\s<>"')]*)?)/gi

export function extractUrls(text) {
  const found = new Set()
  const out = []
  let m
  URL_RE.lastIndex = 0
  while ((m = URL_RE.exec(text)) !== null) {
    let u = m[0].replace(/[.,;:!?]+$/, '')
    // skip things that are probably email domains or abbreviations
    const before = text[m.index - 1]
    if (before === '@') continue
    if (!found.has(u.toLowerCase())) { found.add(u.toLowerCase()); out.push({ text: u, index: m.index }) }
  }
  return out
}

// Combination bonuses: patterns that are much more suspicious together.
const COMBOS = [
  { id: 'combo-impersonate-credentials', needs: ['authority', 'otp-request'], bonus: 10, label: 'Official-sounding sender + OTP request' },
  { id: 'combo-urgent-link', needs: ['urgent', 'LINK'], bonus: 8, label: 'Time pressure + link to click' },
  { id: 'combo-threat-pay', needs: ['consequence', 'pay-request'], bonus: 10, label: 'Threat + payment demand' },
  { id: 'combo-kyc-link', needs: ['kyc', 'LINK'], bonus: 12, label: 'KYC pretext + link' },
  { id: 'combo-prize-fee', needs: ['prize', 'pay-request'], bonus: 10, label: 'Prize + fee to claim' },
]

// A phrase such as "Do not share OTP with anyone" is a safety WARNING, not a request.
// For negatable rules we ignore matches that are preceded by a negation in the same clause.
const NEGATION = /\b(do not|don'?t|dont|never|not|avoid|no one|nobody|won'?t|will not|should not|shouldn'?t|cannot|can'?t|mat|kabhi nahi)\b[^.\n]{0,40}$/i
function isNegated(text, index) {
  const before = text.slice(Math.max(0, index - 60), index)
  const clause = before.split(/[.!?\n]/).pop()
  return NEGATION.test(clause)
}

export function analyzeMessage(raw) {
  const text = (raw || '').trim()
  if (!text) return { error: 'Paste a message first, or pick one of the fictional samples.' }
  if (text.length < 8) return { error: 'That message is too short to analyse. Paste the full text.' }
  if (text.length > 6000) return { error: 'That message is very long (limit 6,000 characters). Paste only the suspicious part.' }

  const findings = []
  const highlights = []

  for (const rule of RULES) {
    let matches = []
    if (rule.test) {
      matches = rule.test(text).map((s) => ({ text: s, index: text.indexOf(s) }))
    } else {
      const re = new RegExp(rule.re.source, rule.re.flags.includes('g') ? rule.re.flags : rule.re.flags + 'g')
      let m
      while ((m = re.exec(text)) !== null) {
        if (m[0].length === 0) { re.lastIndex++; continue }
        matches.push({ text: m[0], index: m.index })
        if (matches.length >= 4) break
      }
    }
    if (rule.negatable) matches = matches.filter((m) => !isNegated(text, m.index))
    if (!matches.length) continue
    const sev = rule.weight >= 40 ? 'high' : rule.weight >= 20 ? 'medium' : 'low'
    findings.push({
      id: rule.id, category: rule.category, severity: sev, title: rule.title, weight: rule.weight,
      detail: rule.why, advice: rule.advice, evidence: matches.map((m) => m.text.trim()).filter(Boolean),
      source: 'heuristic',
    })
    matches.forEach((m) => highlights.push({ start: m.index, end: m.index + m.text.length, ruleId: rule.id, category: rule.category, severity: sev }))
  }

  // Links
  const urls = extractUrls(text)
  const linkResults = []
  for (const u of urls) {
    const r = inspectUrl(u.text)
    if (r.error) continue
    linkResults.push({ text: u.text, ...r })
    if (r.score > 0) {
      const sev = r.score >= 55 ? 'high' : r.score >= 25 ? 'medium' : 'low'
      findings.push({
        id: 'link:' + u.text, category: 'link', severity: sev,
        title: `Suspicious link: ${r.host}`,
        weight: Math.min(60, r.score),
        detail: r.findings.filter((f) => f.weight > 0).map((f) => f.title).join('; ') + '. Open the URL Inspector for the full explanation.',
        advice: 'Do not tap the link. Type the official website address yourself or use the official app.',
        evidence: [u.text], source: 'heuristic',
      })
    }
    highlights.push({ start: u.index, end: u.index + u.text.length, ruleId: 'link', category: 'link', severity: r.score >= 25 ? 'high' : 'low' })
  }
  if (urls.length && !findings.some((f) => f.category === 'link')) {
    findings.push({
      id: 'link-present', category: 'link', severity: 'low', title: 'Contains a link',
      weight: 8, detail: 'Links inside unsolicited messages deserve caution even when no pattern looks suspicious. A clean-looking link is NOT proof of safety.',
      advice: 'Prefer typing the official address yourself.', evidence: urls.map((u) => u.text), source: 'heuristic',
    })
  }

  // Combination bonuses
  const ids = new Set(findings.map((f) => f.id))
  const hasLink = findings.some((f) => f.category === 'link')
  const combos = []
  for (const c of COMBOS) {
    const ok = c.needs.every((n) => (n === 'LINK' ? hasLink : ids.has(n)))
    if (ok) combos.push(c)
  }
  const weights = findings.map((f) => f.weight).concat(combos.map((c) => c.bonus))
  // Diminishing combination keeps 0-100 and rewards multiple independent signals.
  const score = findings.length ? diminish(weights) : 0
  const level = levelFor(score)

  const sorted = findings.sort((a, b) => b.weight - a.weight)

  // Recommendations
  const recs = []
  const seen = new Set()
  for (const f of sorted) { if (f.advice && !seen.has(f.advice)) { seen.add(f.advice); recs.push(f.advice) } }
  if (score >= 40) {
    recs.unshift('Do not reply, click links or share any code. Block the sender.')
    recs.push('If money was lost: call 1930 immediately or report at cybercrime.gov.in.')
  }
  recs.push('Verify through the official app, website or number you find yourself.')

  const categories = {}
  for (const f of sorted) categories[f.category] = (categories[f.category] || 0) + f.weight

  return {
    text, score, level, findings: sorted, combos, highlights: mergeHighlights(highlights), links: linkResults,
    categories, recommendations: recs.slice(0, 8), analyzedAt: Date.now(), chars: text.length,
    summary: summarize(score, sorted),
  }
}

function summarize(score, findings) {
  if (!findings.length) return 'No known scam patterns matched. That does not make the message safe. Scammers adapt, so verify any request involving money, codes or links through an official channel.'
  const top = findings.slice(0, 3).map((f) => f.title.toLowerCase())
  const list = top.length > 1 ? top.slice(0, -1).join(', ') + ' and ' + top[top.length - 1] : top[0]
  if (score >= 70) return `Several strong scam signals were found: ${list}. Treat this message as hostile.`
  if (score >= 40) return `Multiple warning signs were found: ${list}. Verify independently before doing anything.`
  return `Some warning signs were found: ${list}. They are weaker on their own, so verify before acting.`
}

function mergeHighlights(hs) {
  const rank = { high: 3, medium: 2, low: 1 }
  const sorted = [...hs].sort((a, b) => a.start - b.start || b.end - a.end)
  const out = []
  for (const h of sorted) {
    const last = out[out.length - 1]
    if (last && h.start < last.end) {
      if (rank[h.severity] > rank[last.severity]) { last.severity = h.severity; last.category = h.category }
      last.end = Math.max(last.end, h.end)
      continue
    }
    out.push({ ...h })
  }
  return out
}

export function segmentText(text, highlights) {
  const segs = []
  let i = 0
  for (const h of highlights) {
    if (h.start > i) segs.push({ text: text.slice(i, h.start) })
    segs.push({ text: text.slice(h.start, h.end), hl: h })
    i = h.end
  }
  if (i < text.length) segs.push({ text: text.slice(i) })
  return segs
}

// Light privacy guard: warn when pasted text looks like real credentials.
export function detectSensitivePaste(text) {
  const warnings = []
  if (/\b\d{16}\b|\b(?:\d{4}[ -]){3}\d{4}\b/.test(text)) warnings.push('a 16-digit number that looks like a card number')
  if (/\b\d{4}\s?\d{4}\s?\d{4}\b/.test(text) && /aadhaar|aadhar/i.test(text)) warnings.push('what looks like an Aadhaar number')
  if (/\b(otp|pin|cvv)\s*(is|:|-|=)?\s*\d{3,8}\b/i.test(text)) warnings.push('what looks like a real OTP, PIN or CVV')
  if (/\bpassword\s*(is|:|=)\s*\S+/i.test(text)) warnings.push('what looks like a password')
  return warnings
}

export { SHORTENERS }
