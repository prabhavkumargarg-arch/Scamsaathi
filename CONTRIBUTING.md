# Contributing to SCAMSAATHI

Thank you for helping people stay safe from fraud. This is a small, client-side educational project, and contributions of rules, scenarios, lessons, fixes and documentation are all welcome.

## Ground rules

* **Be honest in the product.** Do not add wording or labels that claim guaranteed detection, real-time threat intelligence or AI verification unless the feature really exists and is clearly labelled. Keep the *Heuristic finding / Sample data* distinction.
* **Privacy first.** Pasted text must stay in the browser. Do not add analytics, trackers or network calls that send user input anywhere. Any future external service must be opt-in with explicit consent.
* **Fictional samples only.** Never commit real phone numbers, UPI IDs, Aadhaar/PAN numbers, real victims' messages or real credentials. Invent examples and keep links obviously fake.
* **No secrets.** The project needs no API keys or `.env` files. Never commit them.
* Be kind and respectful in issues and reviews.

## Getting started

Requirements: Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/<your-username>/scamsaathi.git
cd scamsaathi
npm install
npm run doctor     # checks Node version and native binaries
npm run dev        # http://127.0.0.1:5173/
```

Before opening a pull request, make sure both commands pass:

```bash
npm test
npm run build
```

Do not upgrade Vite to a Rolldown-based release, and do not remove the `overrides` in `package.json`, without confirming that `npm run doctor` still reports no native binaries (see the README for why).

## Where to make common changes

| I want to... | Edit |
| ------------ | ---- |
| Add or tune a message detection rule | `RULES` in `src/lib/analyzer.js` |
| Add a URL check | `inspectUrl` in `src/lib/urlInspector.js` |
| Add samples, cases, scenarios, lessons or help resources | `src/lib/data.js` |
| Change how progress and the awareness score are stored | `src/lib/store.jsx` |
| Change a screen | the matching file in `src/pages/` |

### Adding a detection rule

Each rule has an `id`, `category`, `weight` (0-100), a regex or `test` function, a plain-language `why`, and `advice`. Rules must be *explainable*: a user should be able to read why it fired. Guidelines:

1. Pick the smallest weight that reflects the signal. Weights are combined with diminishing returns, so many small signals add up without exceeding 100.
2. If the phrase can appear in a safety warning ("do not share your OTP"), set `negatable: true` so negated matches are ignored.
3. Keep regexes bounded (use `{0,40}`-style limits, avoid nested quantifiers) to prevent slow matching on long input.
4. Add tests in `scripts/test-engines.mjs`: at least one message that must trigger the rule and one genuine message that must not.

## Branches and commits

* Fork the repository and create a branch such as `feat/add-gift-card-rule` or `fix/url-port-check`.
* Keep pull requests focused, with a short description of what changed and why, plus screenshots for visual changes.
* Clear commit messages in the imperative mood ("Add ...", "Fix ...") are appreciated.

## Reporting bugs and false results

Open an issue with: the steps to reproduce, what you expected, what happened, and your browser. For a wrong scan result (a scam scored low or a genuine message scored high), paste a **fictionalised** version of the message with names, numbers and links replaced.

For security issues, do **not** open a public issue. See [SECURITY.md](SECURITY.md).

## License

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
