import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, FileSearch, Fingerprint, RotateCcw, Trophy, CheckCircle2, Smartphone } from 'lucide-react'
import { CASES } from '../lib/data.js'
import { useStore } from '../lib/store.jsx'
import { diminish, levelFor } from '../lib/urlInspector.js'
import { PageHeader, RiskGauge, SeverityChip, SourceBadge, Disclaimer, toneClass, sevTone, ProgressBar } from '../components/ui.jsx'

const W = { high: 45, medium: 22, low: 8 }

function buildSegments(message, clues) {
  const spans = []
  clues.forEach((c, idx) => {
    const i = message.indexOf(c.phrase)
    if (i >= 0) spans.push({ start: i, end: i + c.phrase.length, idx })
  })
  spans.sort((a, b) => a.start - b.start)
  const segs = []
  let p = 0
  for (const s of spans) {
    if (s.start < p) continue
    if (s.start > p) segs.push({ t: message.slice(p, s.start) })
    segs.push({ t: message.slice(s.start, s.end), idx: s.idx })
    p = s.end
  }
  if (p < message.length) segs.push({ t: message.slice(p) })
  return segs
}

export default function Detective() {
  const { state, recordCase } = useStore()
  const [caseId, setCaseId] = useState(null)
  const [found, setFound] = useState([])
  const [selected, setSelected] = useState(null)
  const [report, setReport] = useState(false)

  const c = CASES.find((x) => x.id === caseId)
  const segs = useMemo(() => (c ? buildSegments(c.message, c.clues) : []), [c])

  const open = (id) => { setCaseId(id); setFound([]); setSelected(null); setReport(false) }
  const reveal = (idx) => { setSelected(idx); setFound((f) => (f.includes(idx) ? f : [...f, idx])) }
  const revealAll = () => { setFound(c.clues.map((_, i) => i)); setSelected(null) }
  const close = () => { setReport(true); if (!state.demo) recordCase(c.id, found.length, c.clues.length) }

  if (!c) {
    return (
      <div>
        <PageHeader eyebrow="Signature feature" title="Scam Detective Mode" subtitle="Open a case file, examine the suspicious message, and uncover every red flag before you close the case." />
        <div className="grid gap-4 md:grid-cols-2">
          {CASES.map((x) => {
            const done = state.cases[x.id]
            return (
              <motion.button key={x.id} whileHover={{ y: -3 }} onClick={() => open(x.id)} className="glass group relative overflow-hidden p-5 text-left">
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-cy-400/10 blur-2xl transition group-hover:bg-cy-400/20" />
                <FileSearch className="text-cy-400" />
                <h2 className="mt-3 font-display text-lg font-semibold text-white">{x.title}</h2>
                <p className="mt-1 text-sm text-slate-400">{x.brief}</p>
                <div className="mt-4 flex items-center justify-between text-xs"><span className="text-slate-500">{x.clues.length} clues hidden</span>
                  {done ? <span className="chip border-em-400/30 bg-em-400/10 text-em-400"><CheckCircle2 size={12} /> Solved {done.found}/{done.total}</span> : <span className="text-cy-400">Open case →</span>}</div>
              </motion.button>
            )
          })}
        </div>
        <div className="mt-6"><div className="mb-3"><SourceBadge kind="sample" /></div><Disclaimer compact /></div>
      </div>
    )
  }

  const foundClues = found.map((i) => c.clues[i])
  const score = diminish(c.clues.map((x) => W[x.sev]))
  const level = levelFor(score)

  return (
    <div>
      <PageHeader eyebrow={c.title} title="Investigation in progress" subtitle={c.brief}
        right={<button onClick={() => setCaseId(null)} className="btn-ghost self-start text-xs">← All cases</button>} />

      {!report ? (
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-6">
            <div className="glass p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="chip border-white/10 bg-white/5 text-slate-400"><Smartphone size={12} /> From: {c.sender}</span><SourceBadge kind="sample" /></div>
              <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-ink-800 p-4 text-[15px] leading-8 text-slate-100">
                {segs.map((s, i) => s.idx === undefined ? <span key={i}>{s.t}</span> : (
                  <motion.button key={i} onClick={() => reveal(s.idx)} aria-label={`Examine clue: ${s.t}`}
                    className={`rounded px-0.5 underline decoration-dashed underline-offset-4 transition ${found.includes(s.idx) ? `${toneClass[sevTone[c.clues[s.idx].sev]].bg} ${toneClass[sevTone[c.clues[s.idx].sev]].text} decoration-transparent` : 'decoration-slate-500 hover:bg-white/10'} ${selected === s.idx ? 'ring-2 ring-white/40' : ''}`}>
                    {s.t}
                  </motion.button>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Fingerprint size={14} /> Tap underlined phrases to examine them as evidence.</p>
              <div className="mt-4"><div className="mb-1 flex justify-between text-xs text-slate-400"><span>Evidence found</span><span>{found.length}/{c.clues.length}</span></div><ProgressBar value={(found.length / c.clues.length) * 100} tone="em" label="Evidence found" /></div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={revealAll} className="btn-ghost text-xs"><Eye size={14} /> Reveal all clues</button>
                <button onClick={close} disabled={found.length === 0} className="btn-primary text-xs"><Trophy size={14} /> Close case and view report</button>
              </div>
            </div>

            <div className="glass p-5">
              <h2 className="mb-4 font-display text-base font-semibold text-white">Attack timeline</h2>
              <ol className="relative space-y-4 border-l border-white/10 pl-5">
                {c.timeline.map((t, i) => {
                  const lit = found.length > i * (c.clues.length / c.timeline.length) - 0.01 && found.length > 0
                  return (
                    <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }} className="relative">
                      <span className={`absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full border-2 border-ink-900 transition ${lit ? 'bg-cy-400 shadow-[0_0_10px_#38d9f5]' : 'bg-slate-600'}`} />
                      <div className="font-mono text-[11px] text-cy-400">{t.t}</div>
                      <div className={`text-sm transition ${lit ? 'text-slate-100' : 'text-slate-500'}`}>{t.e}</div>
                    </motion.li>
                  )
                })}
              </ol>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold text-white">Evidence board</h2>
            {foundClues.length === 0 && <div className="glass p-5 text-sm text-slate-500">No evidence collected yet. Start by tapping a suspicious phrase.</div>}
            <AnimatePresence>
              {found.map((idx) => {
                const cl = c.clues[idx]; const t = toneClass[sevTone[cl.sev]]
                return (
                  <motion.div key={idx} layout initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} className={`rounded-2xl border p-4 ${t.border} ${t.bg} ${selected === idx ? 'ring-1 ring-white/30' : ''}`}>
                    <div className="flex items-center justify-between"><span className="label">Evidence #{idx + 1}</span><SeverityChip sev={cl.sev} /></div>
                    <div className={`mt-2 font-mono text-xs ${t.text}`}>"{cl.phrase}"</div>
                    <div className="mt-1 text-sm font-semibold text-white">{cl.cat}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{cl.why}</p>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <div className="glass flex flex-col items-center p-6 text-center">
              <div className="label mb-3 text-cy-400">Final risk report</div>
              <RiskGauge score={score} level={level} />
              <div className={`chip mt-5 ${toneClass[level.color].bg} ${toneClass[level.color].border} ${toneClass[level.color].text}`}>{level.label}</div>
              <p className="mt-3 text-sm text-slate-300">You found <b>{found.length}</b> of <b>{c.clues.length}</b> clues.</p>
              {found.length === c.clues.length && <p className="mt-1 flex items-center gap-1 text-xs text-em-400"><Trophy size={13} /> Perfect investigation</p>}
            </div>
            <div className="glass p-5">
              <h2 className="font-display text-lg font-semibold text-white">Verdict</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{c.verdict}</p>
              <h3 className="label mt-5 mb-2">Evidence summary</h3>
              <ul className="space-y-2">
                {c.clues.map((cl, i) => (
                  <li key={i} className="flex items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-xs">
                    <span className={found.includes(i) ? 'text-em-400' : 'text-slate-600'}><CheckCircle2 size={15} /></span>
                    <span className="flex-1 text-slate-300">{cl.cat}: <span className="font-mono text-slate-500">"{cl.phrase.slice(0, 40)}{cl.phrase.length > 40 ? '…' : ''}"</span></span>
                    <SeverityChip sev={cl.sev} />
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-3">
                <button onClick={() => open(c.id)} className="btn-ghost"><RotateCcw size={15} /> Re-investigate</button>
                <button onClick={() => setCaseId(null)} className="btn-primary">Next case</button>
              </div>
            </div>
          </div>
          <Disclaimer compact />
        </motion.div>
      )}
    </div>
  )
}
