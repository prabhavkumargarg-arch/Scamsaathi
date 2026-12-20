// All sample data is FICTIONAL. Names, numbers, links and brands are invented for training.
// Fictional domains use reserved/obviously fake patterns. No real person or business is meant.

export const SAMPLES = [
  { id: 's1', label: 'Fake bank KYC', tag: 'SMS',
    text: 'URGENT: Dear Customer, your SBI account will be blocked within 24 hours as KYC is pending. Update now: http://sbi-kyc-update-now.xyz/login and share the OTP you receive to avoid penalty.' },
  { id: 's2', label: 'Fake internship fee', tag: 'WhatsApp',
    text: 'Congratulations! You are selected for a Data Analyst internship at TechNova Pvt Ltd. No interview required. Pay Rs. 1500 refundable registration fee to UPI ID hr.technova@ybl to confirm your offer letter. Contact us on WhatsApp +91 98XXXXXX10.' },
  { id: 's3', label: 'Fake parcel delivery', tag: 'SMS',
    text: 'India Post: Your parcel could not be delivered due to incomplete address. Pay Rs. 25 redelivery charge within 12 hours: https://bit.ly/indiapost-redeliver or your package will be returned.' },
  { id: 's4', label: 'UPI refund trick', tag: 'WhatsApp',
    text: 'Hello sir, I am from customer care. Your refund of Rs. 4,999 is ready. Please scan this QR code and enter your UPI PIN to receive the refund. Do it immediately, the request expires today.' },
  { id: 's5', label: 'Task-based job', tag: 'Telegram',
    text: 'Part time work from home! Earn Rs. 5000 per day by liking videos. No experience needed. Join our Telegram group t.me/easyearn_demo and send a small deposit of Rs. 500 to start tasks. Guaranteed income!!!' },
  { id: 's6', label: 'Fake scholarship', tag: 'Email',
    text: 'Dear Student, you have been selected for the National Merit Scholarship of Rs. 50,000. To claim your scholarship, submit your Aadhaar number and pay Rs. 300 processing fee at http://nat-scholar-claim.top/apply today. Final notice.' },
  { id: 's7', label: 'Digital arrest call', tag: 'SMS',
    text: 'This is Inspector Rao from Cyber Crime Cell. A parcel in your name contains illegal items. A court notice and arrest warrant is issued. Stay on video call and transfer Rs. 40,000 for verification or you will face arrest.' },
  { id: 's8', label: 'Genuine-style bank alert', tag: 'SMS',
    text: 'Your a/c XX4821 is debited by Rs. 250.00 on 12-Dec. If this was not you, call your bank branch using the number on your card. Do not share OTP with anyone.' },
]

export const THREAT_FEED = [
  { id: 't1', title: 'Fake "electricity bill due" disconnection texts', cat: 'Utility', level: 'high', blurb: 'Messages claim power will be cut tonight unless you call a number or install an app. Utilities do not disconnect via WhatsApp numbers.' },
  { id: 't2', title: 'Parcel "redelivery fee" links', cat: 'Delivery', level: 'medium', blurb: 'A tiny fee is a cover to capture your card or UPI PIN on a look-alike page.' },
  { id: 't3', title: 'Fake KYC app (APK) sent on WhatsApp', cat: 'Banking', level: 'high', blurb: 'The APK can read SMS (including OTPs). Install apps only from official stores.' },
  { id: 't4', title: 'Task-based "like and earn" jobs', cat: 'Jobs', level: 'high', blurb: 'Small early payouts build trust before you are asked for big "deposits".' },
  { id: 't5', title: 'Fake scholarship portals', cat: 'Students', level: 'medium', blurb: 'Look-alike portals collect Aadhaar and bank details and ask for processing fees.' },
  { id: 't6', title: '"Digital arrest" video calls', cat: 'Impersonation', level: 'high', blurb: 'Fraudsters pose as police/CBI/customs. No agency arrests people over video call or demands money.' },
]

// ---------- Scam Detective ----------
export const CASES = [
  {
    id: 'c1',
    title: 'Case #01: The Midnight KYC Alert',
    brief: 'Aarav (19, engineering student) gets this SMS at 11:48 PM. He has a savings account with the bank mentioned. Investigate it.',
    sender: 'VM-SBIALRT (unverified header)',
    message: 'Dear Customer, your SBI YONO account is SUSPENDED due to KYC pending. Update within 2 hours at http://sbi-yono-kyc.top/verify or your account will be permanently blocked. Share the OTP sent to your mobile for verification.',
    clues: [
      { phrase: 'Dear Customer', cat: 'Generic greeting', sev: 'low', why: 'Banks normally address you by name. Mass-sent scams use generic greetings because the sender does not know who you are.' },
      { phrase: 'SUSPENDED due to KYC pending', cat: 'Pretext', sev: 'medium', why: 'The scammer invents a problem you cannot easily check. Real KYC reminders are sent through official apps and branches, not threats.' },
      { phrase: 'within 2 hours', cat: 'Artificial urgency', sev: 'medium', why: 'A short deadline stops you from verifying. Genuine banks give weeks, not hours.' },
      { phrase: 'http://sbi-yono-kyc.top/verify', cat: 'Fake link', sev: 'high', why: 'The domain is "sbi-yono-kyc.top". Only the part right before ".top" matters, and it is not an SBI domain. It is also plain HTTP and uses a cheap .top ending.' },
      { phrase: 'permanently blocked', cat: 'Fear', sev: 'medium', why: 'Threats trigger panic. Account closures do not work this way.' },
      { phrase: 'Share the OTP', cat: 'OTP request', sev: 'high', why: 'The single most dangerous line. An OTP authorises a transaction or login. Sharing it hands over control.' },
    ],
    timeline: [
      { t: '11:48 PM', e: 'SMS arrives from an unverified header' },
      { t: 'Step 1', e: 'Hook: a "suspension" threat creates fear' },
      { t: 'Step 2', e: 'Pressure: a 2-hour deadline discourages checking' },
      { t: 'Step 3', e: 'Trap: link leads to a look-alike login page' },
      { t: 'Step 4', e: 'Kill-shot: the OTP you share approves a transfer' },
    ],
    verdict: 'Almost certainly phishing. Delete, block and report; if you clicked, change your net-banking password and call your bank.',
  },
  {
    id: 'c2',
    title: 'Case #02: The Dream Internship',
    brief: 'Meera (20) receives a WhatsApp message after posting her resume on a job board. Investigate it.',
    sender: '+91 98XXXXXX10 (unsaved number)',
    message: 'Congratulations! You are selected for Marketing Intern at BrightPath Global. Salary Rs. 35,000 per month, work from home, no interview. Pay Rs. 2,000 refundable security deposit to UPI ID hr.brightpath@okaxis to receive your offer letter today.',
    clues: [
      { phrase: 'Congratulations! You are selected', cat: 'Unsolicited win', sev: 'medium', why: 'You never applied to this company. Unexpected selection is a classic lure.' },
      { phrase: 'Rs. 35,000 per month, work from home, no interview', cat: 'Too good to be true', sev: 'medium', why: 'High salary, no interview and remote work for a fresher is unrealistic.' },
      { phrase: 'Pay Rs. 2,000 refundable security deposit', cat: 'Advance fee', sev: 'high', why: 'Legitimate employers never charge candidates. "Refundable" is bait; the money is gone once paid.' },
      { phrase: 'hr.brightpath@okaxis', cat: 'Personal UPI ID', sev: 'medium', why: 'Companies do not collect fees to personal UPI IDs. A real HR department uses official email and bank accounts.' },
      { phrase: 'today', cat: 'Urgency', sev: 'low', why: 'A same-day deadline is meant to avoid you asking your placement cell or parents.' },
    ],
    timeline: [
      { t: 'Day 0', e: 'Scammer scrapes resumes from job boards' },
      { t: 'Step 1', e: 'Hook: instant selection, great pay' },
      { t: 'Step 2', e: 'Trust: a polished name and "offer letter"' },
      { t: 'Step 3', e: 'Ask: small refundable deposit' },
      { t: 'Step 4', e: 'Escalation: more "fees" follow, then silence' },
    ],
    verdict: 'Advance-fee job scam. Never pay to get a job. Verify on the company\'s official website and through your placement cell.',
  },
]

// ---------- Scam Simulator ----------
export const SCENARIOS = [
  {
    id: 'internship', title: 'Fake internship offer', icon: 'briefcase', difficulty: 'Easy',
    channel: 'WhatsApp', from: 'HR Priya (TechNova Careers) +91 98XXXXXX10',
    message: 'Hi! Your resume was shortlisted for a Python Developer internship. Stipend Rs. 25,000. To lock your seat and receive the offer letter, please pay a refundable Rs. 999 onboarding fee to our company UPI.',
    question: 'What do you do?',
    options: [
      { id: 'a', text: 'Pay Rs. 999. It is small and refundable.', correct: false, why: 'Advance fees are the core of this scam. "Refundable" is bait, and the amounts grow after the first payment.' },
      { id: 'b', text: 'Check the company on its official website, ask your placement cell and ignore the payment request.', correct: true, why: 'Correct. Real internships do not charge candidates. Verify through channels you find yourself.' },
      { id: 'c', text: 'Ask them to reduce the fee to Rs. 500.', correct: false, why: 'Negotiating signals you may pay. The fee itself is the red flag.' },
      { id: 'd', text: 'Share your Aadhaar so they can "verify" you first.', correct: false, why: 'Never send ID documents to an unverified recruiter. It enables identity theft.' },
    ],
    lesson: 'Rule: Employers pay you. You never pay them.',
  },
  {
    id: 'scholarship', title: 'Fake scholarship', icon: 'graduation', difficulty: 'Medium',
    channel: 'Email', from: 'scholarship-desk@national-merit-awards.top',
    message: 'Dear Student, you are eligible for the National Merit Scholarship (Rs. 50,000). Click the link and fill in your bank details and Aadhaar. A Rs. 300 processing fee applies. Last date: today.',
    question: 'What is the safest action?',
    options: [
      { id: 'a', text: 'Fill the form fast before the deadline.', correct: false, why: 'The deadline is the pressure lever. Real scholarships have published deadlines.' },
      { id: 'b', text: 'Search the scholarship on the official National Scholarship Portal and your college office. Do not use the link.', correct: true, why: 'Correct. Real schemes are listed on official portals and never charge processing fees.' },
      { id: 'c', text: 'Forward it to friends so they can apply too.', correct: false, why: 'This spreads the scam and puts friends at risk.' },
      { id: 'd', text: 'Pay only the Rs. 300 but not share Aadhaar.', correct: false, why: 'Paying confirms you are an active target, and the form still captures your details.' },
    ],
    lesson: 'Check the sender domain: ".top" is not a government or university domain.',
  },
  {
    id: 'kyc', title: 'Fake bank KYC update', icon: 'landmark', difficulty: 'Easy',
    channel: 'SMS', from: 'VK-BANKKYC',
    message: 'Your bank account will be frozen today. Complete KYC now at http://bank-kyc-verify.click/ and enter the OTP to avoid closure.',
    question: 'You get this SMS. What do you do?',
    options: [
      { id: 'a', text: 'Tap the link and complete KYC.', correct: false, why: 'The page is a clone built to steal your credentials and OTP.' },
      { id: 'b', text: 'Reply STOP to unsubscribe.', correct: false, why: 'Replying confirms your number is active and invites more attempts.' },
      { id: 'c', text: 'Ignore the link. Open your bank\'s official app or visit the branch to check KYC status.', correct: true, why: 'Correct. Always check through the official app or branch.' },
      { id: 'd', text: 'Call the number in the SMS.', correct: false, why: 'Numbers in scam messages connect to the scammer.' },
    ],
    lesson: 'Banks do not freeze accounts through an SMS link or ask for OTPs.',
  },
  {
    id: 'parcel', title: 'Fake parcel delivery', icon: 'package', difficulty: 'Medium',
    channel: 'SMS', from: '+91 70XXXXXX55',
    message: 'Your parcel is held at the depot due to an address error. Pay Rs. 29 redelivery fee: https://bit.ly/parcel-fix-29 . Package returns in 12 hours.',
    question: 'You are expecting a parcel. What now?',
    options: [
      { id: 'a', text: 'Pay Rs. 29. It is so little.', correct: false, why: 'The small fee is a hook. The page captures your card or UPI PIN.' },
      { id: 'b', text: 'Check the courier\'s official app or website with your tracking ID, or contact the seller.', correct: true, why: 'Correct. Track via the seller\'s order page or the courier\'s official site.' },
      { id: 'c', text: 'Open the link only to look, without entering anything.', correct: false, why: 'Opening can still trigger malicious downloads or fingerprinting. Avoid it.' },
      { id: 'd', text: 'Share the message with friends to warn them, with the link intact.', correct: false, why: 'Warn friends in words, but do not forward a live link.' },
    ],
    lesson: 'Shortened links hide the destination. Never pay via an SMS link.',
  },
  {
    id: 'upi', title: 'Fake UPI refund', icon: 'wallet', difficulty: 'Hard',
    channel: 'WhatsApp', from: 'Customer care (unsaved)',
    message: 'You sold an item on a marketplace. The buyer has paid. Approve the collect request on your UPI app and enter your PIN to receive Rs. 8,500 into your account.',
    question: 'A "collect request" notification appears. What do you do?',
    options: [
      { id: 'a', text: 'Enter the UPI PIN to receive the money.', correct: false, why: 'A PIN is needed only to SEND money. Entering it here pays the scammer.' },
      { id: 'b', text: 'Decline the request and report the number.', correct: true, why: 'Correct. Receiving money never needs a PIN or approval.' },
      { id: 'c', text: 'Ask them to send a screenshot of the payment.', correct: false, why: 'Screenshots are easily faked. Check your own bank balance instead.' },
      { id: 'd', text: 'Approve but enter a wrong PIN to test.', correct: false, why: 'Not worth the risk. A single typo-based retry could still complete a payment.' },
    ],
    lesson: 'PIN = money going out. Never enter it to "receive".',
  },
  {
    id: 'job', title: 'Fake job recruitment', icon: 'users', difficulty: 'Medium',
    channel: 'Telegram', from: '@HR_Careers_Official',
    message: 'Earn Rs. 4,000 daily for rating products online. Complete 3 starter tasks and receive Rs. 150 instantly. Then deposit Rs. 3,000 to unlock the premium task and withdraw Rs. 6,000.',
    question: 'The first Rs. 150 actually arrives. What is true?',
    options: [
      { id: 'a', text: 'It must be genuine because I was paid.', correct: false, why: 'Small early payouts are bait to build trust before the big deposit.' },
      { id: 'b', text: 'Deposit more to withdraw bigger earnings.', correct: false, why: 'The more you deposit, the more you lose. Withdrawals never come.' },
      { id: 'c', text: 'Stop, keep the evidence, do not deposit, and report it on cybercrime.gov.in.', correct: true, why: 'Correct. This is the standard task-scam playbook.' },
      { id: 'd', text: 'Invite friends so I earn commission.', correct: false, why: 'This makes you part of the scam chain and endangers friends.' },
    ],
    lesson: 'Payout first, deposit next, loss last. That is the pattern.',
  },
]

// ---------- Academy ----------
export const LESSONS = [
  {
    id: 'phishing', title: 'Phishing awareness', minutes: 4, icon: 'fish', level: 'Beginner',
    summary: 'Spot messages that try to trick you into clicking, logging in or paying.',
    sections: [
      { h: 'What it is', p: 'Phishing is a message that pretends to be from a trusted organisation to make you click a link, open a file or reveal secrets. It arrives by SMS, email, WhatsApp, social media or calls.' },
      { h: 'Five red flags', list: ['Urgency: "within 2 hours", "last chance"', 'Fear: blocked, arrested, penalised', 'A link or file you did not ask for', 'A sender or domain that is slightly "off"', 'A request for OTP, PIN, password or a payment'] },
      { h: 'The 10-second check', p: 'Stop. Who sent it? Could I have caused this? Would the real organisation ask this way? Then verify using an app or number you find yourself.' },
    ],
    quiz: [
      { q: 'Which URL is most likely the real State Bank of India site?', o: ['sbi-kyc-update.xyz', 'www.sbi.co.in', 'sbi.co.in.verify-login.top', 'secure-sbi.click'], a: 1, why: 'Read the domain right to left. "sbi.co.in" ends the genuine one. The others put extra words or endings after the brand name.' },
      { q: 'You get an SMS saying your account will be blocked in 2 hours. First step?', o: ['Tap the link quickly', 'Call the number in the SMS', 'Ignore the link and check via the official app', 'Reply with your OTP'], a: 2, why: 'Never use the link or number in the message. Verify through official channels.' },
      { q: 'Which is a phishing red flag?', o: ['Greeting you by full name', 'Deadline pressure and a link', 'Message sent through the bank\'s app inbox', 'A transaction alert with no link'], a: 1, why: 'Deadline pressure plus a link is the classic combination.' },
    ],
  },
  {
    id: 'password', title: 'Password safety', minutes: 4, icon: 'key', level: 'Beginner',
    summary: 'Build passwords that resist guessing and protect accounts that matter.',
    sections: [
      { h: 'Length beats complexity', p: 'A long passphrase of four or more unrelated words is easier to remember and harder to crack than "P@ssw0rd1".' },
      { h: 'Habits that protect you', list: ['Use a different password for every important account', 'Use a reputable password manager', 'Turn on two-factor authentication (an authenticator app is stronger than SMS)', 'Never share passwords, even with "support"', 'Do not reuse your email password anywhere else'] },
      { h: 'If one leaks', p: 'Change that password and any account that reused it. Check recovery email and phone, and sign out of other devices.' },
    ],
    quiz: [
      { q: 'Which is the strongest choice?', o: ['Rahul@2005', 'Password123', 'violet-teapot-lantern-orbit', 'qwerty!'], a: 2, why: 'A long random passphrase is far stronger than a short pattern with your name or year.' },
      { q: 'Your friend asks for your Instagram password "just to check something". You...', o: ['Share it quickly', 'Share it, then change later', 'Decline and offer another way to help', 'Send it by email'], a: 2, why: 'Passwords are personal. Scammers often use hacked friends to ask.' },
      { q: 'Best way to manage many passwords?', o: ['Same one everywhere', 'Write on a sticky note on the laptop', 'A reputable password manager', 'Save in Notes named "passwords"'], a: 2, why: 'Managers create and store unique passwords securely.' },
    ],
  },
  {
    id: 'upi', title: 'UPI fraud awareness', minutes: 5, icon: 'wallet', level: 'Essential',
    summary: 'Know exactly when you pay and when you only receive.',
    sections: [
      { h: 'The golden rule', p: 'You enter your UPI PIN ONLY when money is leaving your account. Receiving money never needs a PIN, a QR scan or an approval.' },
      { h: 'Common UPI scams', list: ['"Collect request" disguised as a refund', 'QR code sent to "receive" money', 'Fake customer-care numbers found through search', 'Screen-sharing apps installed at a stranger\'s request', 'Wrong-transfer "please return" stories (verify via your bank)'] },
      { h: 'If you lose money', p: 'Call 1930 immediately (the sooner, the better the chance of freezing funds) and then file at cybercrime.gov.in. Also inform your bank.' },
    ],
    quiz: [
      { q: 'A seller says: "Scan this QR to receive your money." You...', o: ['Scan and enter PIN', 'Refuse, since receiving needs no PIN or QR scan', 'Scan but not enter PIN', 'Ask them to resend it'], a: 1, why: 'Scanning a QR and entering a PIN is a payment out.' },
      { q: 'You lose money to a UPI scam. Who do you call first?', o: ['The scammer', '1930 (National Cyber Crime Helpline)', 'A friend', 'Nobody'], a: 1, why: '1930 allows quick action to freeze transfers when reported early.' },
      { q: 'Best source for a bank\'s customer care number?', o: ['A Google ad result', 'A number in a WhatsApp message', 'The back of your card or the official app', 'A caller who says they are from the bank'], a: 2, why: 'Fake care numbers often appear in search results. Use the card or the official app.' },
    ],
  },
  {
    id: 'social', title: 'Social engineering', minutes: 4, icon: 'brain', level: 'Intermediate',
    summary: 'How scammers manipulate emotions rather than computers.',
    sections: [
      { h: 'Hacking people', p: 'Social engineering exploits trust, fear, greed and helpfulness. It needs no technical skill, just a believable story.' },
      { h: 'Common levers', list: ['Authority: "I am from police / bank / CBI"', 'Urgency: "Do it now or else"', 'Fear: arrest, blocking, embarrassment', 'Greed: prizes, easy money', 'Kindness: "my child is in hospital"'] },
      { h: 'Your defence', p: 'Slow down, verify independently, tell someone you trust, and remember that real authorities do not demand secrecy or immediate payment.' },
    ],
    quiz: [
      { q: 'A caller says he is from CBI and you are under "digital arrest". Correct response?', o: ['Stay on the call and obey', 'Pay to clear the case', 'Hang up. No agency arrests people through video calls', 'Share your Aadhaar'], a: 2, why: 'Digital arrest does not exist in Indian law. It is a scam.' },
      { q: 'Which is a social-engineering lever?', o: ['A software update notification from the OS', 'An unknown caller creating fear and urgency', 'A friend telling you in person', 'A printed bank statement'], a: 1, why: 'Fear plus urgency from an unknown party is the pattern.' },
      { q: 'You get "Hi Mum, I changed my number, send money". You...', o: ['Send it', 'Call the old number to confirm', 'Ask for a photo', 'Reply with your bank balance'], a: 1, why: 'Always confirm using an existing, trusted contact method.' },
    ],
  },
  {
    id: 'otp', title: 'OTP safety', minutes: 3, icon: 'shield', level: 'Essential',
    summary: 'Treat every OTP as a key. Never hand it over.',
    sections: [
      { h: 'What an OTP is', p: 'A one-time password confirms that YOU are doing something: logging in, paying, or changing a setting. Whoever has the code can complete that action.' },
      { h: 'Never share an OTP with', list: ['Bank or wallet staff', 'Delivery agents asking over a call', 'Recruiters, "officers" or "customer care"', 'Friends or relatives whose accounts may be hacked', 'Anyone who says "it is to cancel" or "to receive money"'] },
      { h: 'Read before you act', p: 'The SMS that carries the OTP usually says what it is for and often says "do not share". If you did not start the action, ignore it and secure your account.' },
    ],
    quiz: [
      { q: 'A "delivery agent" asks for the OTP you just received to "confirm delivery". You...', o: ['Share it', 'Refuse. Check the order in the app', 'Share only half', 'Share it in a message'], a: 1, why: 'Check the order through the seller app. Never hand over OTPs.' },
      { q: 'You get an OTP you did not request. It means...', o: ['The bank is testing', 'Someone may be trying to access your account', 'Your account is upgraded', 'Nothing'], a: 1, why: 'Unrequested OTPs are a warning. Secure the account.' },
      { q: 'Who is allowed to ask for your OTP?', o: ['Your bank', 'The police', 'A recruiter', 'No one'], a: 3, why: 'No genuine party needs your OTP.' },
    ],
  },
]

// ---------- Help ----------
// Official government / regulator resources. Always type the address yourself; do not use links from messages.
export const HELP = {
  emergency: [
    { id: 'h1', name: 'National Cyber Crime Helpline', code: '1930', kind: 'call', desc: 'Call immediately if money has been lost through UPI, card, net banking or wallet fraud. Quick reporting improves the chance of freezing the money.', tags: ['financial', 'upi', 'bank', 'emergency'], tel: 'tel:1930' },
    { id: 'h2', name: 'Police emergency', code: '112', kind: 'call', desc: 'For immediate threats to personal safety, blackmail or extortion in progress.', tags: ['emergency', 'safety'], tel: 'tel:112' },
    { id: 'h3', name: 'Your bank', code: 'Card / app', kind: 'info', desc: 'Block your card, UPI and net banking using the number on the back of your card or in the official app. Do this alongside 1930.', tags: ['bank', 'financial', 'card'] },
  ],
  general: [
    { id: 'g1', name: 'National Cyber Crime Reporting Portal', url: 'https://cybercrime.gov.in', desc: 'File online complaints for financial fraud, social-media crime, hacking and other cybercrime. Complaints about women and children can be made anonymously.', tags: ['portal', 'report', 'financial', 'general'] },
    { id: 'g2', name: 'Sanchar Saathi / Chakshu', url: 'https://sancharsaathi.gov.in', desc: 'Department of Telecommunications portal. Report suspected fraud calls, SMS and WhatsApp messages, and check mobile connections registered in your name.', tags: ['telecom', 'sms', 'sim', 'report'] },
    { id: 'g3', name: 'CERT-In', url: 'https://www.cert-in.org.in', desc: 'India\'s national agency for cyber-security incidents and advisories.', tags: ['advisory', 'incident'] },
    { id: 'g4', name: 'RBI Complaint Management System', url: 'https://cms.rbi.org.in', desc: 'Escalate unresolved complaints against banks and regulated entities after first approaching the bank.', tags: ['bank', 'rbi', 'grievance'] },
    { id: 'g5', name: 'RBI Sachet', url: 'https://sachet.rbi.org.in', desc: 'Check and report unauthorised deposit-taking and unregulated schemes.', tags: ['rbi', 'investment', 'report'] },
    { id: 'g6', name: 'NPCI (UPI) dispute redressal', url: 'https://www.npci.org.in', desc: 'Information on UPI dispute redressal. Start with your payment app and bank first.', tags: ['upi', 'dispute', 'npci'] },
    { id: 'g7', name: 'National Scholarship Portal', url: 'https://scholarships.gov.in', desc: 'The official place to find and apply for central government scholarships. No genuine scheme charges a fee.', tags: ['students', 'scholarship', 'verify'] },
  ],
  steps: [
    'Stop all communication with the scammer. Do not send more money.',
    'Call 1930 immediately if money was sent. Keep the transaction ID, UPI reference and time ready.',
    'Inform your bank or wallet and block cards / UPI.',
    'Take screenshots of messages, numbers, links and payment proof. Do not delete the chat.',
    'File a complaint at cybercrime.gov.in. Note the acknowledgement number.',
    'Change passwords and enable 2-factor authentication on affected accounts.',
  ],
}

export const DISCLAIMER = 'SCAMSAATHI gives informational, rule-based guidance. It cannot detect every scam and it does not verify threats with live intelligence. Always confirm through official channels. Never share OTPs, PINs or passwords.'
