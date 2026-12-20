import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, History, Award, BookOpen, Search as SearchIcon, ScanSearch, Link2, Database, RotateCcw } from 'lucide-react'
import { LESSONS, SCENARIOS, CASES } from '../lib/data.js'
import { useStore, computeStats } from '../lib/store.jsx'
import { PageHeader, ProgressBar, EmptyState, Tabs, ConfirmDialog, Toast, SourceBadge, toneClass, Disclaimer } from '../components/ui.jsx'
import { Link } from '../lib/router.jsx'

const now = Date.now()
const DEMO = {
  scans: [
    { id: 'd1', type: 'message', preview: 'URGENT: Dear Customer, your SBI account will be blocked within 24 hours…', score: 96, level: 'High risk', tone: 'danger', ts: now - 3600e3 },
    { id: 'd2', type: 'url', preview: 'bit.ly/parcel-fix-29', score: 24, level: 'Some warning signs', tone: 'warn', ts: now - 7200e3 },
    { id: 'd3', type: 'message', preview: 'Congratulations! You are selected for a Data Analyst internship…', score: 83, level: 'High risk', tone: 'danger', ts: now - 86400e3 },
    { id: 'd4', type: 'url', preview: 'www.sbi.co.in', score: 0, level: 'No obvious red flags', tone: 'em', ts: now - 90000e3 },
  ],
  lessons: { phishing: { done: true }, otp: { done: true }, upi: { done: true } },
  quizzes: { phishing: { best: 3, total: 3, attempts: 1 }, otp: { best: 2, total: 3, attempts: 2 }, upi: { best: 3, total: 3, attempts: 1 } },
  simulator: { internship: { correct: true }, kyc: { correct: true }, parcel: { correct: false } },
  cases: { c1: { done: true, found: 6, total: 6 } },
}

function ago(ts) {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  return `${Math.round(h / 24)} d ago`
}

export default function Profile() {
  const real = useStore()
  const { state, clearHistory, resetAll, storageOk } = real
  const demo = state.demo
  const data = demo ? DEMO : state
  const stats = useMemo(() => (demo ? computeStats({ ...DEMO }) : real), [demo, real])
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState('')

  const scans = data.scans.filter((s) => (filter === 'all' || s.type === filter) && s.preview.toLowerCase().includes(q.toLowerCase()))
  const circ = 2 * Math.PI * 52

  return (
    <div>
      <PageHeader eyebrow="My Security Profile" title="Your progress, kept on this device"
        subtitle="Everything below is stored only in your browser's local storage. There are no accounts and nothing is uploaded."
        right={demo ? <SourceBadge kind="sample" /> : null} />

      {!storageOk && <div className="mb-4 rounded-xl border border-warn/30 bg-warn/10 p-3 text-xs text-amber-200">Your browser is blocking local storage, so progress will not persist after you close this tab.</div>}

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6">
          <div className="glass flex flex-col items-center p-6 text-center">
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="9" />
                <motion.circle cx="60" cy="60" r="52" fill="none" stroke="url(#ag)" strokeWidth="9" strokeLinecap="round" strokeDasharray={circ}
                  initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: circ * (1 - stats.awareness / 100) }} transition={{ duration: 1.1, ease: 'easeOut' }} />
                <defs><linearGradient id="ag" x1="0" x2="1"><stop offset="0" stopColor="#38d9f5" /><stop offset="1" stopColor="#34e0a1" /></linearGradient></defs>
              </svg>
              <div className="absolute inset-0 grid place-items-center"><div><div className="font-display text-4xl font-bold text-white">{stats.awareness}</div><div className="label">of 100</div></div></div>
            </div>
            <div className="mt-3 chip border-cy-400/30 bg-cy-400/10 text-cy-300"><Award size={12} /> {stats.rank}</div>
            <p className="mt-2 text-xs text-slate-500">Security awareness score</p>
          </div>

          <div className="glass space-y-3 p-5">
            <h2 className="font-display text-sm font-semibold text-white">How the score is built</h2>
            {[['Lessons', stats.breakdown.lessons, 40], ['Quizzes', stats.breakdown.quizzes, 30], ['Simulator', stats.breakdown.simulator, 20], ['Detective', stats.breakdown.detective, 10]].map(([l, v, max]) => (
              <div key={l}><div className="mb-1 flex justify-between text-xs text-slate-400"><span>{l}</span><span className="font-mono">{v}/{max}</span></div><ProgressBar value={(v / max) * 100} label={l} tone="em" /></div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { l: 'Lessons', v: `${stats.lessonsDone}/${LESSONS.length}`, i: BookOpen },
              { l: 'Scenarios', v: `${stats.simCorrect}/${SCENARIOS.length}`, i: Award },
              { l: 'Cases solved', v: `${stats.casesDone}/${CASES.length}`, i: SearchIcon },
              { l: 'Scans', v: data.scans.length, i: ScanSearch },
            ].map((s) => (
              <div key={s.l} className="glass p-4"><s.i size={16} className="text-cy-400" /><div className="mt-2 font-display text-2xl font-bold text-white">{s.v}</div><div className="text-xs text-slate-500">{s.l}</div></div>
            ))}
          </div>

          <section className="glass p-5">
            <h2 className="mb-3 font-display text-base font-semibold text-white">Lessons and quiz scores</h2>
            <ul className="divide-y divide-white/[0.06]">
              {LESSONS.map((l) => {
                const done = data.lessons[l.id]?.done; const qz = data.quizzes[l.id]
                return (
                  <li key={l.id} className="flex items-center gap-3 py-2.5 text-sm">
                    <span className={`h-2 w-2 rounded-full ${done ? 'bg-em-400' : 'bg-slate-600'}`} />
                    <span className="flex-1 text-slate-200">{l.title}</span>
                    {qz ? <span className="font-mono text-xs text-cy-400">{qz.best}/{qz.total}<span className="ml-1 text-slate-600">· {qz.attempts}x</span></span> : <Link to="/academy" className="text-xs text-slate-500 hover:text-cy-400">Start</Link>}
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="glass p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white"><History size={16} className="text-cy-400" /> Scan history</h2>
              <Tabs value={filter} onChange={setFilter} tabs={[{ id: 'all', label: 'All' }, { id: 'message', label: 'Messages' }, { id: 'url', label: 'URLs' }]} />
            </div>
            <div className="relative mb-3"><SearchIcon size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search history" placeholder="Search history" className="field py-2 pl-9 text-xs" /></div>
            {data.scans.length === 0 ? (
              <EmptyState icon={History} title="No scans yet" body="Scan a message or URL and it will appear here. History is saved only on this device."
                action={<div className="flex gap-2"><Link to="/xray" className="btn-primary">Scan message</Link><Link to="/url" className="btn-ghost">Inspect URL</Link></div>} />
            ) : scans.length === 0 ? <p className="py-4 text-center text-sm text-slate-500">No matching scans.</p> : (
              <ul className="space-y-2">
                {scans.map((s) => {
                  const t = toneClass[s.tone || 'cy']
                  return (
                    <li key={s.id} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5">
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold ${t.bg} ${t.text}`}>{s.score}</span>
                      <div className="min-w-0 flex-1"><div className="truncate text-sm text-slate-200">{s.preview}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">{s.type === 'url' ? <Link2 size={11} /> : <ScanSearch size={11} />}{s.type === 'url' ? 'URL' : 'Message'} · {s.level} · {ago(s.ts)}</div></div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="glass p-5">
            <h2 className="mb-1 flex items-center gap-2 font-display text-base font-semibold text-white"><Database size={16} className="text-cy-400" /> Your data</h2>
            <p className="mb-4 text-xs text-slate-500">Scan history keeps only a short, masked preview, never the full message. You can delete it at any time.</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn-ghost" onClick={() => setConfirm('history')} disabled={demo || state.scans.length === 0}><Trash2 size={15} /> Clear scan history</button>
              <button className="btn-danger" onClick={() => setConfirm('all')} disabled={demo}><RotateCcw size={15} /> Reset all progress</button>
            </div>
            {demo && <p className="mt-3 text-xs text-warn">Demo mode is on, so sample data is shown and your real data is protected from changes.</p>}
          </section>
          <Disclaimer compact />
        </div>
      </div>

      <ConfirmDialog open={confirm === 'history'} title="Clear scan history?" body="This removes all saved scan previews from this device. Lessons and scores are kept." confirmLabel="Clear history"
        onCancel={() => setConfirm(null)} onConfirm={() => { clearHistory(); setConfirm(null); setToast('Scan history cleared') }} />
      <ConfirmDialog open={confirm === 'all'} title="Reset everything?" body="This deletes scan history, lesson progress, quiz scores and simulator results from this device. It cannot be undone." confirmLabel="Reset all"
        onCancel={() => setConfirm(null)} onConfirm={() => { resetAll(); setConfirm(null); setToast('All local data cleared') }} />
      <Toast toast={toast} onClose={() => setToast('')} />
    </div>
  )
}
