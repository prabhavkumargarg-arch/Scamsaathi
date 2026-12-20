// Heuristic URL inspector. Pure functions, no network access.
// It can only flag suspicious PATTERNS. It can never prove a URL is safe.

export const SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'rb.gy', 'shorturl.at',
  'ow.ly', 'buff.ly', 'tiny.cc', 'rebrand.ly', 'bl.ink', 'v.gd', 'tr.im', 'qr.ae', 'lnkd.in',
]

// Well-known brands (esp. Indian) commonly impersonated, with their genuine registrable domains.
export const BRANDS = {
  sbi: ['sbi.co.in', 'onlinesbi.sbi', 'sbi.bank.in'],
  hdfc: ['hdfcbank.com'],
  icici: ['icicibank.com'],
  axis: ['axisbank.com'],
  paytm: ['paytm.com'],
  phonepe: ['phonepe.com'],
  gpay: ['pay.google.com'],
  npci: ['npci.org.in'],
  amazon: ['amazon.in', 'amazon.com'],
  flipkart: ['flipkart.com'],
  google: ['google.com', 'google.co.in'],
  microsoft: ['microsoft.com', 'live.com'],
  whatsapp: ['whatsapp.com'],
  instagram: ['instagram.com'],
  facebook: ['facebook.com'],
  indiapost: ['indiapost.gov.in'],
  incometax: ['incometax.gov.in'],
  uidai: ['uidai.gov.in'],
  aadhaar: ['uidai.gov.in'],
  irctc: ['irctc.co.in'],
  linkedin: ['linkedin.com'],
  netflix: ['netflix.com'],
  fedex: ['fedex.com'],
  dhl: ['dhl.com'],
  bluedart: ['bluedart.com'],
}

const RISKY_TLDS = ['xyz', 'top', 'click', 'link', 'icu', 'buzz', 'rest', 'gq', 'tk', 'ml', 'cf', 'ga', 'work', 'support', 'live', 'cam', 'monster', 'loan', 'zip', 'mov', 'cyou', 'sbs']
const SECOND_LEVEL = ['co', 'com', 'org', 'net', 'gov', 'ac', 'edu', 'nic', 'res']
const LURE_WORDS = ['login', 'signin', 'verify', 'update', 'secure', 'kyc', 'account', 'refund', 'claim', 'reward', 'prize', 'bonus', 'wallet', 'unlock', 'suspend', 'confirm', 'otp', 'pay', 'support', 'helpdesk']

export function normalizeUrl(raw) {
  const input = (raw || '').trim()
  if (!input) return { error: 'Please paste a URL to inspect.' }
  if (input.length > 2048) return { error: 'That URL is too long to analyse (limit 2048 characters).' }
  if (/\s/.test(input)) return { error: 'A URL cannot contain spaces. Paste one URL at a time.' }
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(input)
  const withScheme = hasScheme ? input : 'http://' + input
  if (hasScheme && !/^https?:/i.test(input)) {
    return { error: `Unsupported scheme "${input.split(':')[0]}:". SCAMSAATHI inspects http(s) links only. Be careful with links that open apps or download files.` }
  }
  try {
    const u = new URL(withScheme)
    if (!u.hostname) return { error: 'No hostname found in that URL.' }
    return { url: u, assumedScheme: !hasScheme }
  } catch {
    return { error: 'That does not look like a valid URL. Check for typos and try again.' }
  }
}

function registrable(host) {
  const parts = host.split('.')
  if (parts.length <= 2) return host
  const last = parts[parts.length - 1]
  const second = parts[parts.length - 2]
  if (last.length === 2 && SECOND_LEVEL.includes(second) && parts.length >= 3) return parts.slice(-3).join('.')
  return parts.slice(-2).join('.')
}

function isIPv4(h) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(h) }
function isNumericHost(h) { return /^(0x[0-9a-f]+|\d+)$/i.test(h) }

export function inspectUrl(raw) {
  const n = normalizeUrl(raw)
  if (n.error) return { error: n.error }
  const u = n.url
  const host = u.hostname.toLowerCase().replace(/\.$/, '')
  const reg = registrable(host)
  const findings = []
  const add = (id, severity, title, detail, weight) => findings.push({ id, severity, title, detail, weight, source: 'heuristic' })

  if (n.assumedScheme) {
    findings.push({ id: 'noscheme', severity: 'info', title: 'No http/https given', detail: 'We assumed http:// only to parse the address. Real links in scam messages often hide the real destination, so always check the domain.', weight: 0, source: 'heuristic' })
  }

  if (u.protocol === 'http:' && !n.assumedScheme) {
    add('http', 'medium', 'Connection is not encrypted (HTTP)', 'The link uses plain HTTP. Genuine banks, payment apps and government portals use HTTPS. Anything you type on an HTTP page can be read or altered in transit.', 18)
  }

  if (isIPv4(host) || isNumericHost(host) || host.startsWith('[')) {
    add('ip', 'high', 'Address is an IP number, not a name', 'Legitimate services use a domain name you can recognise. Raw IP addresses are commonly used to hide where a phishing page is hosted.', 32)
  }

  if (u.username || u.password) {
    add('userinfo', 'high', 'Contains an "@" / embedded credentials trick', 'Text before the "@" is ignored by the browser, so the link can display a trusted name while sending you somewhere else.', 34)
  }

  if (host.startsWith('xn--') || host.includes('.xn--')) {
    add('punycode', 'high', 'Internationalised (punycode) domain', 'Characters from other alphabets can look identical to English letters (e.g. a Cyrillic "а" for "a") to imitate a real brand.', 30)
  }

  if (SHORTENERS.includes(host) || SHORTENERS.includes(reg)) {
    add('shortener', 'medium', 'URL shortener hides the real destination', 'Shorteners such as ' + reg + ' mask the final site. Scammers use them to bypass your judgement. Do not open it unless you trust the sender, and never enter payment or login details after a shortened link.', 24)
  }

  const labels = host.split('.')
  const tld = labels[labels.length - 1]
  if (RISKY_TLDS.includes(tld)) {
    add('tld', 'medium', `Uncommon ending ".${tld}"`, 'This ending is cheap or free to register and is over-represented in abuse reports. It is not proof of fraud, but banks and government bodies in India use .in, .gov.in, .co.in, .bank.in or .com.', 16)
  }

  // Brand impersonation
  const hostNoDots = host.replace(/[.-]/g, '')
  let brandHit = null
  for (const [brand, domains] of Object.entries(BRANDS)) {
    if (domains.includes(host) || domains.some((d) => host.endsWith('.' + d))) continue // genuine
    const inLabels = labels.slice(0, -1).some((l) => l.split('-').includes(brand) || l.includes(brand))
    if (inLabels || hostNoDots.includes(brand)) { brandHit = { brand, domains }; break }
  }
  if (brandHit) {
    add('brand', 'high', `Domain mentions "${brandHit.brand}" but is not the official site`,
      `The registrable domain here is ${reg}. The official domain for this brand is ${brandHit.domains.join(' / ')}. Putting a brand name inside a different domain is a classic phishing trick.`, 38)
  }

  // Lookalike (typosquat): digits/letter swaps
  const deLeet = reg.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w')
  if (deLeet !== reg) {
    for (const [brand, domains] of Object.entries(BRANDS)) {
      if (domains.includes(deLeet) && !domains.includes(reg)) {
        add('typosquat', 'high', 'Looks like a character-swap of a real domain', `"${reg}" resembles "${deLeet}" when look-alike characters (0/o, 1/l, rn/m) are swapped.`, 40)
        break
      }
    }
  }

  // Excess subdomains
  const subCount = Math.max(0, labels.length - (reg.split('.').length))
  if (subCount >= 3) {
    add('subdomains', 'medium', `Unusually many subdomains (${subCount})`, 'Long chains like secure.login.verify.example.com are used to push the real domain out of sight. Read the domain from right to left.', 20)
  } else if (subCount >= 2 && !brandHit) {
    add('subdomains', 'low', 'Multiple subdomain levels', 'Not suspicious by itself, but check that the part just before the ending is the organisation you expect.', 8)
  }

  // Hyphens/digits
  const regLabel = reg.split('.')[0]
  if ((regLabel.match(/-/g) || []).length >= 2) {
    add('hyphens', 'medium', 'Several hyphens in the domain name', 'Domains stuffed with hyphens (e.g. sbi-kyc-update-now) are typical of throwaway phishing sites.', 14)
  }
  if (/\d{4,}/.test(regLabel)) {
    add('digits', 'low', 'Long run of digits in the domain', 'Auto-generated domains often contain number strings.', 8)
  }

  // Lure words in host or path
  const hay = (host + u.pathname).toLowerCase()
  const lures = LURE_WORDS.filter((w) => hay.includes(w))
  if (lures.length >= 2) {
    add('lures', 'medium', 'Urgency / account words in the address', `Words such as ${lures.slice(0, 5).map((w) => '"' + w + '"').join(', ')} appear in the address. Real organisations rarely need these to be spelled out in a link.`, 12)
  } else if (lures.length === 1) {
    add('lures', 'low', 'Account-related word in the address', `The word "${lures[0]}" appears in the address. Common in both genuine and fake links, so check the domain itself.`, 5)
  }

  if (u.port && !['80', '443', ''].includes(u.port)) {
    add('port', 'medium', `Non-standard port :${u.port}`, 'Normal websites seldom need an explicit port number.', 12)
  }

  if (/\.(apk|exe|scr|msi|bat|jar|zip|rar|dmg)(\?|$)/i.test(u.pathname)) {
    add('download', 'high', 'Link points directly to a downloadable file', 'Fake "KYC", "RTO challan" or "bank rewards" apps spread as .apk files. Install apps only from official stores.', 30)
  }

  if (u.search.length > 120 || /(redirect|url|next|return|goto)=https?/i.test(u.search)) {
    add('redirect', 'low', 'Long or redirecting query string', 'The link may bounce you through other sites. Inspect where you finally land before entering any details.', 8)
  }

  const score = diminish(findings.map((f) => f.weight))
  const level = levelFor(score)
  const real = findings.filter((f) => f.weight > 0 || f.severity === 'info')

  return {
    input: u.href,
    host, registrable: reg, protocol: u.protocol, path: u.pathname, findings: real, score, level,
    noFlags: findings.filter((f) => f.weight > 0).length === 0,
    checkedAt: Date.now(),
  }
}

// Combine weights so that many small flags still add up but can't exceed 100.
export function diminish(weights) {
  let remaining = 100
  for (const w of weights.filter((x) => x > 0)) remaining *= 1 - Math.min(w, 95) / 100
  return Math.round(100 - remaining)
}

export function levelFor(score) {
  if (score >= 70) return { id: 'high', label: 'High risk', color: 'danger' }
  if (score >= 40) return { id: 'elevated', label: 'Elevated risk', color: 'warn' }
  if (score >= 15) return { id: 'caution', label: 'Some warning signs', color: 'warn' }
  return { id: 'low', label: 'No obvious red flags', color: 'em' }
}
