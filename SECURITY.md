# Security Policy

## Scope

SCAMSAATHI is a static, client-side web application. It has no server, database, user accounts, authentication or API keys. All analysis runs in the visitor's browser, and progress is kept in the browser's `localStorage`.

Relevant security topics for this project include:

* cross-site scripting (XSS) or unsafe rendering of pasted text or URLs,
* denial of service through input that makes the rule engines slow (for example catastrophic regex backtracking),
* any code path that sends user input to a third party,
* leaking or persisting more user data than documented,
* vulnerable or malicious dependencies and supply-chain issues,
* incorrect or misleading safety guidance that could put users at risk (for example telling a user a risky link is safe).

## Supported versions

Only the latest version on the `main` branch is supported.

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

1. Use GitHub's private reporting: open the **Security** tab of this repository and choose **Report a vulnerability** (enable *Private vulnerability reporting* in the repository settings if it is not shown).
2. If that is unavailable, email **[your-security-email@example.com]** (replace this placeholder) with the subject `SCAMSAATHI security report`.

Include a description, steps to reproduce, the affected page, your browser, and the potential impact. Please do not include real personal data, and do not test against sites you do not own.

You can expect an acknowledgement within a reasonable time, a fix or a clear explanation for any issue confirmed in scope, and credit in the release notes if you wish.

## Privacy design

* Pasted messages and URLs are analysed locally and are never transmitted.
* Scan history stores only a short preview, the score and a timestamp, for the latest 50 scans. For messages the preview is the first 90 characters with runs of four or more digits masked. For URLs it is the host and path (the query string is not stored, but the path is not masked, so avoid pasting links that contain personal tokens).
* The only third-party requests are font files from Google Fonts. Self-host the fonts if that is a concern.
* The app warns users when pasted text looks like a card number, OTP, PIN or password, and asks them not to paste real secrets.

## Content-Security-Policy

`SCAMSAATHI_CSP=1 npm run build` adds a strict `Content-Security-Policy` meta tag to the production build. It is off by default so hosting platforms that inject their own scripts are not broken. Deployers who control their own headers are encouraged to set an equivalent policy.

## Dependency hygiene

* Dependencies are pinned through `package-lock.json`; use `npm ci` for reproducible installs.
* `.npmrc` sets `omit=optional` and `package.json` replaces Rollup and esbuild with WebAssembly builds so the toolchain contains no native binaries.
* Run `npm audit` periodically and keep React, Vite and Vitest updated, re-running `npm run doctor` after upgrades.
* Never commit secrets. The `.gitignore` excludes `.env*`, key files and `.embarko/`.

## Reminder for users

SCAMSAATHI gives informational, rule-based guidance and does not verify threats. If you have lost money to fraud in India, contact your bank and the National Cyber Crime Helpline (1930), and report at cybercrime.gov.in, confirming details on the official sites.
