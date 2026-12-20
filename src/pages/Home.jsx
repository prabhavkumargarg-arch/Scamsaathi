import { motion } from 'framer-motion'
import { ArrowRight, Link2, ScanSearch, Search, GraduationCap, Gamepad2, PhoneCall, Clock } from 'lucide-react'
import { Link } from '../lib/router.jsx'
import { useStore } from '../lib/store.jsx'
import { THREAT_FEED, SAMPLES, LESSONS } from '../lib/data.js'
import ShieldHero from '../components/ShieldHero.jsx'
import { Disclaimer, ProgressBar, SourceBadge, toneClass, EmptyState } from '../components/ui.jsx'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } }
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }

export default function Home() {
  const { state, progress, lessonsDone, awareness } = useStore()
  const recent = state.scans.slice(0, 3)
  const alerts = SAMPLES.filter((s) => ['s1', 's3', 's7'].includes(s.id))

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* Hero */}
      <motion.section variants={item} className="glass relative overflow-hidden p-6 sm:p-10">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="chip border-cy-400/30 bg-cy-400/10 text-cy-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-em-400" /> Runs 100% in your browser</span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl">
              Before You Trust It, <span className="bg-gradient-to-r from-cy-400 to-em-400 bg-clip-text text-transparent">Scan It.</span>
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-slate-400">
              Understand suspicious SMS, WhatsApp messages, emails and links. See exactly which warning signs were found and why, then learn to spot scams yourself.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/xray" className="btn-primary px-5 py-3"><ScanSearch size={18} /> Scan a suspicious message</Link>
              <Link to="/url" className="btn-ghost px-5 py-3"><Link2 size={18} /> Inspect a URL</Link>
            </div>
            <p className="mt-4 text-xs text-slate-500">Rule-based guidance. Not a guarantee of safety. Never share OTPs or PINs.</p>
          </div>
          <div className="flex justify-center"><ShieldHero /></div>
        </div>
      </motion.section>

      {/* Quick tools */}
      <motion.section variants={item} className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { to: '/detective', icon: Search, t: 'Scam Detective', d: 'Investigate a case' },
          { to: '/simulator', icon: Gamepad2, t: 'Scam Simulator', d: 'Practice decisions' },
          { to: '/academy', icon: GraduationCap, t: 'Cyber Academy', d: 'Short lessons' },
          { to: '/help', icon: PhoneCall, t: 'India Cyber Help', d: 'Report fraud' },
        ].map((q) => (
          <Link key={q.to} to={q.to} className="glass group p-4 transition hover:border-cy-400/30 hover:bg-white/[0.06]">
            <q.icon size={20} className="text-cy-400" />
            <div className="mt-3 text-sm font-semibold text-white">{q.t}</div>
            <div className="mt-0.5 flex items-center justify-between text-xs text-slate-500">{q.d}<ArrowRight size={14} className="transition group-hover:translate-x-0.5 group-hover:text-cy-400" /></div>
          </Link>
        ))}
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Threat activity */}
        <motion.section variants={item} className="glass p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-white">Recent threat activity</h2>
            <SourceBadge kind="sample" />
          </div>
          <p className="mb-4 text-xs text-slate-500">Illustrative scam patterns for awareness. This is not a live feed and does not reflect real-time detections.</p>
          <ul className="divide-y divide-white/[0.06]">
            {THREAT_FEED.map((t) => {
              const tone = toneClass[t.level === 'high' ? 'danger' : 'warn']
              return (
                <li key={t.id} className="flex gap-3 py-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${t.level === 'high' ? 'bg-danger' : 'bg-warn'}`} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-white">{t.title}</span>
                      <span className={`chip ${tone.bg} ${tone.border} ${tone.text}`}>{t.cat}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{t.blurb}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </motion.section>

        <div className="space-y-6">
          {/* Progress */}
          <motion.section variants={item} className="glass p-5">
            <h2 className="font-display text-lg font-semibold text-white">Your security learning</h2>
            <div className="mt-4 flex items-end justify-between">
              <div><div className="font-display text-4xl font-bold text-white">{awareness}</div><div className="label mt-1">Awareness score</div></div>
              <div className="text-right text-xs text-slate-400">{lessonsDone}/{LESSONS.length} lessons</div>
            </div>
            <div className="mt-3"><ProgressBar value={progress} tone="em" label="Learning progress" /></div>
            <Link to="/academy" className="btn-ghost mt-4 w-full">Continue learning <ArrowRight size={14} /></Link>
          </motion.section>

          {/* Recent scans */}
          <motion.section variants={item} className="glass p-5">
            <h2 className="font-display text-lg font-semibold text-white">Your recent scans</h2>
            {recent.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Nothing scanned yet. Your scans stay on this device only.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {recent.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-xs">
                    <span className={`grid h-8 w-8 place-items-center rounded-lg font-mono text-[11px] font-bold ${toneClass[s.tone || 'cy'].bg} ${toneClass[s.tone || 'cy'].text}`}>{s.score}</span>
                    <span className="min-w-0 flex-1 truncate text-slate-300">{s.preview}</span>
                    <Clock size={12} className="text-slate-600" />
                  </li>
                ))}
              </ul>
            )}
          </motion.section>
        </div>
      </div>

      {/* Featured scam alerts */}
      <motion.section variants={item}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-white">Featured scam alerts</h2>
          <SourceBadge kind="sample" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {alerts.map((a) => (
            <div key={a.id} className="glass flex flex-col p-4">
              <div className="mb-2 flex items-center justify-between"><span className="text-sm font-semibold text-white">{a.label}</span><span className="chip border-white/10 bg-white/5 text-slate-400">{a.tag}</span></div>
              <p className="line-clamp-4 flex-1 font-mono text-xs leading-relaxed text-slate-400">{a.text}</p>
              <Link to={`/xray?sample=${a.id}`} className="btn-ghost mt-4 text-xs">Analyse this sample <ArrowRight size={13} /></Link>
            </div>
          ))}
        </div>
      </motion.section>

      <Disclaimer />
    </motion.div>
  )
}
