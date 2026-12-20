// Run with: npm run doctor
// Checks Node version and scans node_modules for native binaries or the Rolldown bundler.
import { existsSync, readdirSync, statSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

let bad = 0
const ok = (m) => console.log('  OK   ' + m)
const no = (m) => { bad++; console.log('  FAIL ' + m) }

const [maj, min] = process.versions.node.split('.').map(Number)
const nodeOk = maj > 22 || (maj === 22 && min >= 12) || (maj === 20 && min >= 19)
nodeOk ? ok(`Node ${process.versions.node}`) : no(`Node ${process.versions.node} is too old. Install Node 22 LTS from nodejs.org (needs 20.19+ or 22.12+).`)

if (!existsSync('node_modules')) {
  no('node_modules is missing. Run: npm install')
} else {
  const vite = JSON.parse(readFileSync('node_modules/vite/package.json', 'utf8')).version
  Number(vite.split('.')[0]) <= 7 ? ok(`Vite ${vite}`) : no(`Vite ${vite} uses Rolldown (native). Delete node_modules and package-lock.json, then npm install.`)
  existsSync('node_modules/rolldown') ? no('rolldown is installed (native binary, can be blocked by Windows).') : ok('rolldown is not installed')

  const found = []
  const walk = (d, depth = 0) => {
    if (depth > 6) return
    for (const n of readdirSync(d)) {
      const p = join(d, n)
      let s; try { s = statSync(p) } catch { continue }
      if (s.isDirectory()) walk(p, depth + 1)
      else if (/\.(node|exe|dll)$/i.test(n)) found.push(p)
    }
  }
  walk('node_modules')
  found.length === 0 ? ok('no native .node/.exe/.dll files in node_modules') : found.forEach((f) => no('native file: ' + f))
}
console.log(bad ? `\n${bad} problem(s) found.` : '\nEnvironment looks good.')
process.exit(bad ? 1 : 0)
