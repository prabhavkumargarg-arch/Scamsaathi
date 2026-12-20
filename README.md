# SCAMSAATHI

**Before You Trust It, Scan It.**

A browser-based digital safety platform that helps students and everyday internet users in India understand suspicious SMS and WhatsApp messages, links, fake job and internship offers, and UPI payment scams.

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![Built with React](https://img.shields.io/badge/React-19-61dafb)
![Vite](https://img.shields.io/badge/Vite-7-646cff)
![No backend](https://img.shields.io/badge/backend-none-lightgrey)

> **Live demo:** _add your Embarko link here_

---

## Table of contents

1. [Overview](#overview)
2. [Problem statement](#problem-statement)
3. [Proposed solution](#proposed-solution)
4. [Features](#features)
5. [Technology stack](#technology-stack)
6. [Screenshots](#screenshots)
7. [Installation](#installation)
8. [Local development](#local-development)
9. [Testing](#testing)
10. [Deployment](#deployment)
11. [Privacy and honesty](#privacy-and-honesty)
12. [Limitations and disclaimers](#limitations-and-disclaimers)
13. [Future scope](#future-scope)
14. [Contributing, security and license](#contributing-security-and-license)
15. [Authors](#authors)

---

## Overview

SCAMSAATHI ("saathi" means companion) is a single-page web app that runs entirely in the browser. You paste a suspicious message or link and it explains, rule by rule, which warning signs it found, how risky the text looks, and what to do next. It also teaches scam awareness through investigation cases, practice scenarios and short lessons, and points to the official Indian channels for reporting fraud.

## Problem statement

Digital payment fraud is common in India. Fake KYC alerts, "refundable" internship fees, parcel-redelivery links, task-based job scams and UPI "collect request" tricks reach people through SMS and WhatsApp every day. Victims are often students and first-time online-payment users. Most advice about scams is generic, hard to apply to the message in front of you, and does not explain *why* something is suspicious.

## Proposed solution

SCAMSAATHI explains instead of just labelling. Every score comes from a named, readable rule, so the user sees the exact phrase that was matched, why it matters, and what a safer action looks like. Learning features (a detective mode, a simulator and lessons) build the habit of pausing and verifying through official channels. The app is honest about its limits: it is rule-based guidance, not a guarantee, and it never claims to verify a message or link with live threat intelligence.

## Features

| # | Feature | What it does |
| - | ------- | ------------ |
| 1 | **Home dashboard** | Hero with animated shield, quick actions, recent threat activity and featured alerts (clearly labelled *sample data*), learning progress and recent scans. |
| 2 | **Message X-Ray** | Paste a message (or pick one of 8 fictional samples). 22 explainable rules look for urgency, threats, OTP/PIN/password requests, payment instructions, impersonation, fake fees, off-platform contact and more, including some Hindi/Hinglish phrasing. Links inside the message are inspected too. Output: 0-100 risk score, highlighted text, expandable explanations, safety recommendations and a "copy evidence summary" button. Safety warnings such as "Do not share OTP" are not counted as requests. |
| 3 | **URL Inspector** | Pattern checks on the address only (the page is never visited): IP-based hosts, `@` tricks, punycode, URL shorteners, brand look-alikes and character swaps, risky endings, long subdomain chains, plain HTTP, odd ports, direct file downloads and more. A result with no flags says clearly that this does **not** mean the link is safe. |
| 4 | **Scam Detective** | Two fictional investigation cases. Tap suspicious phrases to collect evidence, watch the attack timeline light up, then close the case for a risk report. |
| 5 | **Scam Simulator** | Six fictional scenarios: fake internship, fake scholarship, fake bank KYC, fake parcel delivery, fake UPI refund and fake job recruitment. Choose what you would do and get an explanation for every option. |
| 6 | **Cyber Academy** | Five lessons (phishing, password safety, UPI fraud, social engineering, OTP safety) with 3-question quizzes, search and level filter. |
| 7 | **India Cyber Help** | Separates **emergency financial fraud** (call 1930, police 112, your bank) from **general cybercrime and grievance** resources (cybercrime.gov.in, Sanchar Saathi, CERT-In, RBI, NPCI, National Scholarship Portal), with search, filters and a "first 6 steps" checklist. |
| 8 | **My Security Profile** | Awareness score with a transparent formula (40 lessons, 30 quizzes, 20 simulator, 10 detective), completed lessons, quiz scores, scan history with search and filter, and buttons to clear history or reset all local data. |

Also included: a **demo mode** (shows a sample profile and stops saving, so real progress is protected), animated page transitions, a mobile bottom navigation bar, empty and error states, and a not-found page.

### Source labels

Findings are labelled by where they come from:

* **Heuristic finding**: produced by the rules in this repository (used by Message X-Ray and URL Inspector).
* **Sample data**: fictional example content for training (threat activity, samples, cases, scenarios).
* The component library also defines *AI-generated suggestion* and *Verified threat intel* labels, but **no feature uses them**, because the app has no AI model or threat-intelligence integration.

## Technology stack

Verified from `package.json` and the source:

| Area | Technology |
| ---- | ---------- |
| UI framework | React 19 |
| Build tool / dev server | Vite 7 with `@vitejs/plugin-react` |
| Styling | Tailwind CSS 3 (+ PostCSS, Autoprefixer) |
| Animation | Framer Motion (plus a few CSS animations) |
| Icons | Lucide React |
| Routing | Small custom hash router (`src/lib/router.jsx`), so no server rewrite rules are needed |
| State and persistence | React context + `localStorage` (`src/lib/store.jsx`) |
| Detection | Plain JavaScript rule engines (`src/lib/analyzer.js`, `src/lib/urlInspector.js`) |
| Tests | Vitest, jsdom, React Testing Library, plus a Node engine test script |
| Fonts | Inter, Space Grotesk, JetBrains Mono, loaded from Google Fonts |

There is no backend, database, API key or environment variable.

> **Why does `package.json` override `rollup` and `esbuild`?** They are replaced by their WebAssembly builds (`@rollup/wasm-node`, `esbuild-wasm`) so the dev and build tools contain no native binaries. Some Windows security policies (for example Smart App Control) block unsigned native binaries, which breaks newer Vite versions that depend on them. Vite 7 is used on purpose; do not upgrade to a Rolldown-based Vite without re-checking this.

## Screenshots

> Placeholders. Add images to [`docs/screenshots/`](docs/screenshots/) (see the file list there), then replace each line below with the image.

| Screen | Screenshot |
| ------ | ---------- |
| Home dashboard | _add `docs/screenshots/home.png`_ |
| Message X-Ray result | _add `docs/screenshots/xray-result.png`_ |
| URL Inspector | _add `docs/screenshots/url-inspector.png`_ |
| Scam Detective | _add `docs/screenshots/detective.png`_ |
| Scam Simulator | _add `docs/screenshots/simulator.png`_ |
| Cyber Academy | _add `docs/screenshots/academy.png`_ |
| India Cyber Help | _add `docs/screenshots/help.png`_ |
| My Security Profile | _add `docs/screenshots/profile.png`_ |
| Mobile view | _add `docs/screenshots/mobile.png`_ |

Example Markdown once an image exists: `![Home dashboard](docs/screenshots/home.png)`

## Installation

Requirements: **Node.js 20.19+ or 22.12+** (22 LTS recommended) and npm.

```bash
git clone https://github.com/<your-username>/scamsaathi.git
cd scamsaathi
npm install
```

Check that your environment is healthy (Node version, no native binaries or Rolldown):

```bash
npm run doctor
```

## Local development

```bash
npm run dev
```

Open **http://127.0.0.1:5173/** (the dev server is bound to IPv4 loopback on purpose; on some Windows setups `localhost` resolves to IPv6 and shows "refused to connect"). Keep the terminal open while you use the app.

| Command | Purpose |
| ------- | ------- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally (http://127.0.0.1:4173/) |
| `npm test` | Run engine tests, then UI interaction tests |
| `npm run test:engines` | Run only the fast detection-engine tests |
| `npm run doctor` | Check Node version and look for native binaries |

### Troubleshooting

* **`Cannot find module './rolldown-binding.wasi.cjs'`**: you have a Rolldown-based Vite. Delete `node_modules` and `package-lock.json`, then run `npm install` with the files in this repository.
* **A Windows security policy blocks a file**: note the exact path in the error message and report it; do not disable protection. `npm run doctor` should report no native files for this project.
* **Page does not open**: make sure `npm run dev` is still running and use the URL it prints.

## Testing

`npm test` runs:

1. `scripts/test-engines.mjs`: 26 checks of the message analyzer and URL inspector (scam samples score high, genuine alerts score low, invalid input is rejected, "Do not share OTP" is not treated as a request, and so on).
2. `src/app.test.jsx`: 10 interaction tests with Vitest and React Testing Library (all routes render, scanning, quiz scoring, simulator, detective, clearing history, search filters).

These tests do not check visual appearance or real-browser behaviour beyond what jsdom provides. GitHub Actions runs them on every push through `.github/workflows/ci.yml`.

## Deployment

SCAMSAATHI builds to plain static files, so it can be hosted anywhere that serves a folder.

```bash
npm run build
```

The output is `dist/` (`index.html`, `assets/`, `favicon.svg`). Asset paths are relative and routing uses URL hashes (`#/xray`), so no rewrite rules are needed and it works from any sub-path.

**Embarko:** a copy of this project is deployed on Embarko as a static site. To deploy your own build, zip the **contents** of `dist/` (so `index.html` is at the top of the ZIP) and upload it from Embarko's "Host new app" page, following Embarko's current documentation at https://embarko.ai/docs. Check their guide for claiming the app so it is not removed after the trial period.

Optional hardening: `SCAMSAATHI_CSP=1 npm run build` adds a strict Content-Security-Policy meta tag. It is off by default because some hosts inject their own scripts.

## Privacy and honesty

* Everything runs in your browser. Pasted messages and URLs are **not** uploaded anywhere.
* The only network request the app makes is loading fonts from Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`). If you need zero third-party requests, self-host the fonts.
* Progress is stored in your browser's `localStorage` under the key `scamsaathi.v1`. Scan history keeps only a short preview, never the full message: for messages the first 90 characters with runs of four or more digits masked, for URLs the host and path (the query string is not stored). The latest 50 scans are kept. You can clear history or reset everything from My Security Profile.
* The app warns you if pasted text looks like a real card number, OTP, PIN or password. Do not paste real secrets.
* Sample messages, cases, scenarios and the "threat activity" list are **fictional**. They use real bank and brand names only to make training realistic; no affiliation or endorsement is implied, and the links, numbers and UPI IDs in them are invented.

## Limitations and disclaimers

* **Not a guarantee.** Results are informational and rule-based. SCAMSAATHI can miss scams (false negatives) and flag genuine messages (false positives). Always verify through official channels.
* **No AI model and no live threat intelligence.** Nothing is checked against blocklists, reputation services or live databases, and no URL is visited.
* **A clean result is not a safe result.** A link with no flagged patterns can still be malicious.
* The rules are mostly English with limited Hindi/Hinglish coverage, and they target common patterns seen in India. New tactics will not be recognised until rules are added.
* The help numbers and portal addresses were compiled by hand. Confirm them on the official websites before relying on them, and update `src/lib/data.js` if they change.
* Data lives only in one browser on one device. There are no accounts and no sync. Clearing browser data removes progress.
* No linter configuration is included yet, and accessibility has been considered (labels, roles, reduced-motion support) but not formally audited.
* This project is an educational tool and is not legal, financial or law-enforcement advice.

## Future scope

* More rule packs and languages (Hindi, Tamil, Telugu, Bengali, Marathi) and rule-quality tests with larger labelled datasets.
* Optional, consent-based AI explanations through a small backend, kept clearly labelled and separate from the rule-based score.
* Optional integration with an authoritative reputation source for links, shown under a separate "verified" label.
* A browser extension or share-sheet target for checking messages directly from WhatsApp or SMS apps.
* Exportable evidence report (PDF) formatted for cybercrime complaints.
* More detective cases, scenarios and lessons, plus teacher/classroom mode.
* Installable PWA with offline support and self-hosted fonts.
* ESLint, Prettier and a formal accessibility audit.

## Contributing, security and license

* Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).
* To report a vulnerability, see [SECURITY.md](SECURITY.md).
* Project layout: [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md).
* Licensed under the [MIT License](LICENSE).

If you have lost money to fraud in India, call **1930** immediately and report at **cybercrime.gov.in** (confirm both on the official sites). Do not use this app as a substitute.

## Authors

| Name | Role | Contact |
| ---- | ---- | ------- |
| _[Your name]_ | _Creator and maintainer_ | _[GitHub profile or email]_ |
| _[Contributor name]_ | _[Role]_ | _[GitHub profile]_ |

Built for the Embarko Student Challenge. _[Add college / team name if you wish.]_
