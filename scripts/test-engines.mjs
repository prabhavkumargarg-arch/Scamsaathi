import { analyzeMessage, extractUrls, detectSensitivePaste } from '../src/lib/analyzer.js'
import { inspectUrl } from '../src/lib/urlInspector.js'

let fail = 0
const ok = (name, cond, extra = '') => { if (!cond) fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')) }

const scam1 = 'URGENT: Your SBI account will be blocked within 24 hours due to KYC pending. Update now at http://sbi-kyc-update.xyz/login and share the OTP you receive.'
const r1 = analyzeMessage(scam1)
ok('KYC/OTP scam scores high', r1.score >= 70, 'score=' + r1.score)
ok('KYC scam finds otp rule', r1.findings.some((f) => f.id === 'otp-request'))
ok('KYC scam finds link', r1.findings.some((f) => f.category === 'link'))

const scam2 = 'Congratulations! You are selected for internship at TCS. Pay Rs. 1500 refundable registration fee to upi id hr.tcs@ybl. Contact us on WhatsApp.'
const r2 = analyzeMessage(scam2)
ok('Internship fee scam >= 60', r2.score >= 60, 'score=' + r2.score)

const benign = 'Hey, are we still meeting for lunch at 1pm tomorrow? Let me know.'
const r3 = analyzeMessage(benign)
ok('Benign scores 0', r3.score === 0, 'score=' + r3.score)

const bank = 'Your a/c XX1234 is debited by Rs. 250.00 on 12-Dec. If not you, call your bank branch. -HDFC Bank'
const r4 = analyzeMessage(bank)
ok('Plain bank alert stays below 40', r4.score < 40, 'score=' + r4.score)

// Regression: safety warnings must not be treated as requests
const warn1 = analyzeMessage('Your OTP is 482913 for login. Do not share OTP with anyone. -Amazon')
ok('"Do not share OTP" is not an OTP request', !warn1.findings.some((f) => f.id === 'otp-request'), 'score=' + warn1.score)
const warn2 = analyzeMessage('Dear user, never share your PIN or password with anyone, including bank staff.')
ok('"never share your PIN" is not a PIN request', !warn2.findings.some((f) => f.id === 'pin-pass'), 'score=' + warn2.score)
ok('Genuine bank alert stays under 20', analyzeMessage('Your a/c XX4821 is debited by Rs. 250.00 on 12-Dec. If this was not you, call your bank branch using the number on your card. Do not share OTP with anyone.').score < 20)
ok('Real OTP request still caught', analyzeMessage('Please share your OTP to verify your account').findings.some((f) => f.id === 'otp-request'))

ok('Empty returns error', !!analyzeMessage('').error)
ok('Too long returns error', !!analyzeMessage('a'.repeat(7000)).error)
ok('Score within 0-100', [r1, r2, r3, r4].every((r) => r.score >= 0 && r.score <= 100))

const hing = analyzeMessage('Sir apna OTP bhejo warna account band ho jayega')
ok('Hinglish OTP detected', hing.score >= 40, 'score=' + hing.score)

// URL tests
const u1 = inspectUrl('http://192.168.1.5/login')
ok('IP URL flagged', u1.findings.some((f) => f.id === 'ip'))
const u2 = inspectUrl('https://bit.ly/3abcd')
ok('Shortener flagged', u2.findings.some((f) => f.id === 'shortener'))
const u3 = inspectUrl('https://secure.login.verify.hdfcbank.com.account-update.xyz/')
ok('Brand + subdomain + tld flagged', u3.findings.some((f) => f.id === 'brand') && u3.score >= 60, 'score=' + u3.score)
const u4 = inspectUrl('https://www.sbi.co.in/')
ok('Official domain has no brand flag', !u4.findings.some((f) => f.id === 'brand'), 'score=' + u4.score)
ok('Clean URL says no obvious red flags but flagged noFlags', u4.noFlags === true)
const u5 = inspectUrl('not a url')
ok('Invalid URL errors', !!u5.error)
const u6 = inspectUrl('javascript:alert(1)')
ok('Unsupported scheme errors', !!u6.error)
const u7 = inspectUrl('https://paypa1.com')
ok('Typosquat detection runs', Array.isArray(u7.findings))
const u8 = inspectUrl('https://google.com@evil.example.top/')
ok('@ trick flagged', u8.findings.some((f) => f.id === 'userinfo'))
const u9 = inspectUrl('https://amazon-india-prize.top/claim')
ok('Amazon impersonation flagged', u9.findings.some((f) => f.id === 'brand'))

ok('extractUrls finds link', extractUrls('visit http://x.xyz/a now').length === 1)
ok('sensitive paste guard', detectSensitivePaste('my otp is 482913').length === 1)

console.log(fail ? `\n${fail} FAILED` : '\nAll engine tests passed')
process.exit(fail ? 1 : 0)
