import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Strict Content-Security-Policy, injected into production builds only
// (the dev server needs inline scripts for hot reload).
const csp = () => ({
  name: 'inject-csp',
  // Opt-in (SCAMSAATHI_CSP=1 npm run build). Off by default because a host may inject its own scripts.
  apply: (_cfg, { command }) => command === 'build' && process.env.SCAMSAATHI_CSP === '1',
  transformIndexHtml: (html) =>
    html.replace(
      '<head>',
      `<head>\n    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'none'" />`,
    ),
})

// base './' keeps asset paths relative so the static build deploys to any host or sub-folder.
export default defineConfig({
  plugins: [react(), csp()],
  base: './',
  // Bind explicitly to IPv4 loopback. On Windows "localhost" can resolve to IPv6 (::1) while the server
  // listens elsewhere, which shows up in Chrome as "localhost refused to connect".
  server: { host: '127.0.0.1', port: 5173, strictPort: false },
  preview: { host: '127.0.0.1', port: 4173, strictPort: false },
  build: { outDir: 'dist', sourcemap: false },
  test: { environment: 'jsdom' },
})
