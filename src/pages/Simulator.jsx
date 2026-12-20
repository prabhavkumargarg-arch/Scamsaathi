import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Briefcase, GraduationCap, Landmark, Package, Wallet, Users, CheckCircle2, XCircle, RotateCcw, ArrowRight, Lightbulb } from 'lucide-react'
import { SCENARIOS } from '../lib/data.js'
import { useStore } from '../lib/store.jsx'
import { PageHeader, SourceBadge, Disclaimer, ProgressBar } from '../components/ui.jsx'

const ICONS = { briefcase: Briefcase, graduation: GraduationCap, landmark: Landmark, package: Package, wallet: Wallet, users: Users }
const diffTone = { Easy: 'text-em-400 border-em-400/30 bg-em-400/10', Medium: 'text-warn border-warn/30 bg-warn/10', Hard: 'text-danger border-danger/30 bg-danger/10' }

export default function Simulator() {
  const { state, recordScenario, simCorrect } = useStore()
  const [id, setId] = useState(null)
  const [choice, setChoice] = useState(null)
  const sc = SCENARIOS.find((s) => s.id === id)

  const pick = (opt) => {
    if (choice) return
    setChoice(opt.id)
    if (!state.demo) recordScenario(sc.id, opt.correct)
  }
  const open = (sid) => { setId(sid); setChoice(null) }
  const nextId = () => { const i = SCENARIOS.findIndex((s) => s.id === id); return SCENARIOS[(i + 1) % SCENARIOS.length].id }

  if (!sc) {
    return (
      <div>
        <PageHeader eyebrow="Scam Simulator" title="Practise before it's real"
          subtitle="Fictional but realistic scam situations. Decide what you would do, then see exactly why each choice is safe or risky." />
        <div className="glass mb-6 p-4"><div className="mb-1 flex justify-between text-xs text-slate-400"><span>Scenarios mastered</span><span>{simCorrect}/{SCENARIOS.length}</span></div><ProgressBar value={(simCorrect / SCENARIOS.length) * 100} tone="em" label="Simulator progress" /></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SCENARIOS.map((s) => {
            const Icon = ICONS[s.icon] || Briefcase
            const rec = state.simulator[s.id]
            return (
              <motion.button key={s.id} whileHover={{ y: -3 }} onClick={() => open(s.id)} className="glass p-5 text-left transition hover:border-cy-400/30">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-cy-400/10 text-cy-400"><Icon size={20} /></span>
                  <span className={`chip ${diffTone[s.difficulty]}`}>{s.difficulty}</span>
                </div>
                <h2 className="mt-3 font-display text-base font-semibold text-white">{s.title}</h2>
                <p className="mt-1 text-xs text-slate-500">via {s.channel}</p>
                <div className="mt-4 text-xs">{rec ? (rec.correct ? <span className="flex items-center gap-1 text-em-400"><CheckCircle2 size={13} /> Mastered</span> : <span className="text-warn">Tried, try again</span>) : <span className="text-cy-400">Start →</span>}</div>
              </motion.button>
            )
          })}
        </div>
        <div className="mt-6 space-y-3"><SourceBadge kind="sample" /><Disclaimer compact /></div>
      </div>
    )
  }

  const selected = sc.options.find((o) => o.id === choice)
  const correct = sc.options.find((o) => o.correct)

  return (
    <div>
      <PageHeader eyebrow={`Scenario · ${sc.title}`} title={sc.question}
        right={<button onClick={() => setId(null)} className="btn-ghost self-start text-xs">← All scenarios</button>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="glass p-5">
          <div className="mb-3 flex items-center justify-between"><span className="chip border-white/10 bg-white/5 text-slate-400">{sc.channel}</span><SourceBadge kind="sample" /></div>
          <div className="text-xs text-slate-500">From</div><div className="mb-3 font-mono text-sm text-slate-300">{sc.from}</div>
          <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-ink-800 p-4 text-[15px] leading-7 text-slate-100">{sc.message}</div>
        </div>

        <div className="space-y-3">
          {sc.options.map((o) => {
            const chosen = choice === o.id
            const reveal = !!choice
            const style = !reveal ? 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07]'
              : o.correct ? 'border-em-400/50 bg-em-400/10'
              : chosen ? 'border-danger/50 bg-danger/10' : 'border-white/[0.05] bg-white/[0.02] opacity-60'
            return (
              <motion.button key={o.id} onClick={() => pick(o)} disabled={reveal} whileTap={{ scale: reveal ? 1 : 0.985 }}
                className={`w-full rounded-2xl border p-4 text-left text-sm transition ${style}`}>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/15 font-mono text-[11px] uppercase text-slate-400">
                    {reveal && o.correct ? <CheckCircle2 size={16} className="text-em-400" /> : reveal && chosen ? <XCircle size={16} className="text-danger" /> : o.id}
                  </span>
                  <div><div className="text-slate-100">{o.text}</div>
                    {reveal && (chosen || o.correct) && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className={`mt-2 text-xs leading-relaxed ${o.correct ? 'text-em-400' : 'text-red-300'}`}>{o.why}</motion.p>}
                  </div>
                </div>
              </motion.button>
            )
          })}

          <AnimatePresence>
            {choice && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass p-5">
                <div className={`font-display text-lg font-semibold ${selected.correct ? 'text-em-400' : 'text-danger'}`}>{selected.correct ? 'Well done, that was the safe choice.' : 'Not quite. Here is the safe answer.'}</div>
                {!selected.correct && <p className="mt-2 text-sm text-slate-300"><b>Safest action:</b> {correct.text}</p>}
                <p className="mt-3 flex gap-2 text-sm text-slate-300"><Lightbulb size={16} className="mt-0.5 shrink-0 text-cy-400" />{sc.lesson}</p>
                {state.demo && <p className="mt-2 text-[11px] text-warn">Demo mode: this result was not saved.</p>}
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={() => setChoice(null)} className="btn-ghost"><RotateCcw size={15} /> Try again</button>
                  <button onClick={() => open(nextId())} className="btn-primary">Next scenario <ArrowRight size={15} /></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
