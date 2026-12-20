import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Home, ScanSearch, Link2, Search, Gamepad2, GraduationCap, PhoneCall, UserCircle, MoreHorizontal, X, FlaskConical, ShieldCheck,
} from 'lucide-react'
import { Link, useRouter } from '../lib/router.jsx'
import { useStore } from '../lib/store.jsx'

export const NAV = [
  { path: '/', label: 'Home', short: 'Home', icon: Home },
  { path: '/xray', label: 'Message X-Ray', short: 'X-Ray', icon: ScanSearch },
  { path: '/url', label: 'URL Inspector', short: 'URLs', icon: Link2 },
  { path: '/detective', label: 'Scam Detective', short: 'Detective', icon: Search },
  { path: '/simulator', label: 'Scam Simulator', short: 'Simulator', icon: Gamepad2 },
  { path: '/academy', label: 'Cyber Academy', short: 'Academy', icon: GraduationCap },
  { path: '/help', label: 'India Cyber Help', short: 'Help', icon: PhoneCall },
  { path: '/profile', label: 'My Security Profile', short: 'Profile', icon: UserCircle },
]
const PRIMARY = ['/', '/xray', '/url', '/academy']

function isActive(path, cur) {
  return path === '/' ? cur === '/' : cur === path || cur.startsWith(path + '/')
}

export function Logo({ size = 28 }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid place-items-center rounded-lg border border-cy-400/30 bg-cy-400/10" style={{ width: size, height: size }}>
        <ShieldCheck size={size * 0.62} className="text-cy-400" />
      </span>
      <span className="font-display text-[15px] font-bold tracking-[0.12em] text-white">SCAM<span className="text-cy-400">SAATHI</span></span>
    </span>
  )
}

function DemoToggle({ compact = false }) {
  const { state, setDemo } = useStore()
  return (
    <button onClick={() => setDemo(!state.demo)} aria-pressed={state.demo}
      className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${state.demo ? 'border-warn/40 bg-warn/10 text-warn' : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'}`}>
      <FlaskConical size={14} /> {compact ? 'Demo' : 'Demo mode'} <span className="opacity-70">{state.demo ? 'ON' : 'OFF'}</span>
    </button>
  )
}

export default function Layout({ children }) {
  const { path } = useRouter()
  const { state } = useStore()
  const [more, setMore] = useState(false)
  const moreItems = NAV.filter((n) => !PRIMARY.includes(n.path))

  return (
    <div className="min-h-screen lg:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.06] bg-ink-950/80 p-4 backdrop-blur-xl lg:flex">
        <Link to="/" className="mb-1 px-2 py-3"><Logo /></Link>
        <p className="px-2 pb-4 text-[11px] text-slate-500">Before You Trust It, Scan It.</p>
        <nav className="flex-1 space-y-1" aria-label="Main">
          {NAV.map((n) => {
            const active = isActive(n.path, path)
            return (
              <Link key={n.path} to={n.path} aria-current={active ? 'page' : undefined}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? 'bg-white/[0.07] text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'}`}>
                {active && <motion.span layoutId="navbar-active" className="absolute inset-y-2 left-0 w-0.5 rounded bg-cy-400" />}
                <n.icon size={18} className={active ? 'text-cy-400' : ''} /> {n.label}
              </Link>
            )
          })}
        </nav>
        <div className="space-y-3">
          <DemoToggle />
          <p className="px-1 text-[10px] leading-relaxed text-slate-600">Runs in your browser. Nothing you paste is sent anywhere.</p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-ink-950/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link to="/"><Logo size={26} /></Link>
        <DemoToggle compact />
      </header>

      {state.demo && (
        <div className="border-b border-warn/20 bg-warn/10 px-4 py-2 text-center text-xs text-warn">
          Demo mode: scans are not saved and the profile shows sample data. Your real progress is untouched.
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:pb-12 lg:pt-10">
        <AnimatePresence mode="wait">
          <motion.div key={path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom nav */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-ink-950/90 backdrop-blur-xl lg:hidden" aria-label="Mobile">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {PRIMARY.map((p) => {
            const n = NAV.find((x) => x.path === p)
            const active = isActive(p, path)
            return (
              <li key={p}>
                <Link to={p} aria-current={active ? 'page' : undefined} className={`relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${active ? 'text-cy-400' : 'text-slate-500'}`}>
                  {active && <motion.span layoutId="mobile-active" className="absolute -top-px h-0.5 w-8 rounded bg-cy-400" />}
                  <n.icon size={20} /> {n.short}
                </Link>
              </li>
            )
          })}
          <li>
            <button onClick={() => setMore(true)} aria-label="More" aria-haspopup="dialog"
              className={`flex w-full flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${moreItems.some((m) => isActive(m.path, path)) ? 'text-cy-400' : 'text-slate-500'}`}>
              <MoreHorizontal size={20} /> More
            </button>
          </li>
        </ul>
      </nav>

      <AnimatePresence>
        {more && (
          <motion.div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)}>
            <motion.div role="dialog" aria-modal="true" aria-label="More pages" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="safe-bottom absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-white/10 bg-ink-900 p-4" onClick={(e) => e.stopPropagation()}>
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15" />
              <div className="mb-3 flex items-center justify-between">
                <span className="label">More</span>
                <button onClick={() => setMore(false)} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"><X size={18} /></button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {moreItems.map((n) => (
                  <Link key={n.path} to={n.path} onClick={() => setMore(false)} className="glass flex items-center gap-3 p-3.5 text-sm font-medium text-white">
                    <n.icon size={18} className="text-cy-400" /> {n.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
