# Project structure

```text
scamsaathi/
├── .github/
│   └── workflows/ci.yml        GitHub Actions: npm ci, npm test, npm run build
├── docs/
│   └── screenshots/            Put README screenshots here (see its README.md)
├── public/
│   └── favicon.svg             Copied to the site root by Vite
├── scripts/
│   ├── doctor.mjs              Environment check (Node version, no Rolldown, no native binaries)
│   └── test-engines.mjs        Fast tests for the message analyzer and URL inspector
├── src/
│   ├── main.jsx                React entry point
│   ├── App.jsx                 Route table, lazy-loaded pages, error boundary, 404 page
│   ├── index.css               Tailwind layers, glass/button/field component classes, animations
│   ├── app.test.jsx            Vitest + React Testing Library interaction tests
│   ├── components/
│   │   ├── Layout.jsx          Desktop sidebar, mobile top bar and bottom nav, demo-mode toggle
│   │   ├── ShieldHero.jsx      Animated shield illustration for the home page
│   │   └── ui.jsx              Shared UI: risk gauge, scan overlay, source badges, tabs, toasts, dialogs
│   ├── lib/
│   │   ├── analyzer.js         Message rule engine (22 rules, combination bonuses, link inspection)
│   │   ├── urlInspector.js     URL pattern checks and the shared score/level helpers
│   │   ├── data.js             Fictional samples, cases, scenarios, lessons, quizzes and help resources
│   │   ├── store.jsx           localStorage persistence and awareness-score calculation
│   │   └── router.jsx          Tiny hash router (works on any static host)
│   └── pages/
│       ├── Home.jsx            Home dashboard
│       ├── MessageXRay.jsx     Message X-Ray
│       ├── UrlInspector.jsx    URL Inspector
│       ├── Detective.jsx       Scam Detective
│       ├── Simulator.jsx       Scam Simulator
│       ├── Academy.jsx         Cyber Academy
│       ├── Help.jsx            India Cyber Help
│       └── Profile.jsx         My Security Profile
├── .gitignore                  Excludes node_modules, dist, logs, env files, keys, archives
├── .npmrc                      omit=optional (never install optional native packages)
├── .nvmrc                      Node 22
├── index.html                  Vite HTML entry (meta tags, font links)
├── package.json                Scripts, dependencies, engines, overrides (WASM rollup/esbuild)
├── package-lock.json           Exact dependency tree (use `npm ci`)
├── postcss.config.js           Tailwind + Autoprefixer
├── tailwind.config.js          Design tokens: colours, fonts, animations
├── vite.config.js              Vite config: relative base, IPv4 dev server, optional CSP plugin
├── README.md  LICENSE  CONTRIBUTING.md  SECURITY.md  PROJECT_STRUCTURE.md
```

Generated folders such as `node_modules/` and `dist/` are not committed.

## How the pieces fit together

1. `main.jsx` mounts `App.jsx`, which wraps everything in `StoreProvider` (saved progress) and `RouterProvider` (hash routing).
2. `App.jsx` maps the first URL segment (`#/xray`, `#/url`, ...) to a page. Pages other than Home are lazy-loaded, so each opens as its own small chunk.
3. **Message X-Ray** calls `analyzeMessage()` in `analyzer.js`. For each matching rule it returns a finding with the weight, the matched text, an explanation and advice. Any URLs found in the text are passed to `inspectUrl()` in `urlInspector.js`.
4. Scores are combined with `diminish()`: `score = 100 - 100 * product(1 - weight/100)`. Many small signals add up but never exceed 100. Named combinations (for example KYC pretext plus a link) add extra weight.
5. `levelFor()` converts a score into a risk level (low, caution, elevated, high) used by the gauge and badges.
6. `store.jsx` saves lessons, quiz results, simulator results, detective cases, scan previews and the demo flag under `localStorage["scamsaathi.v1"]`. `computeStats()` derives the awareness score (40 lessons, 30 quizzes, 20 simulator, 10 detective).
7. **Demo mode** swaps the profile to sample data and skips saving, so real progress is not changed.

## Data and labelling

All content in `data.js` is fictional training material, except the entries in `HELP`, which point to government and regulator resources and must be re-checked against official sites before each release. See the README's "Privacy and honesty" and "Limitations" sections.
