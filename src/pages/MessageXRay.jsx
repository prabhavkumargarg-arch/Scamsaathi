import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eraser, ScanSearch, ShieldAlert, Lightbulb, ChevronDown, Link2, Wand2, ShieldCheck, Copy, Check } from 'lucide-react'
import { useRouter, Link } from '../lib/router.jsx'
import { useStore } from '../lib/store.jsx'
import { SAMPLES } from '../lib/data.js'
import { analyzeMessage, CATEGORIES, detectSensitivePaste, segmentText } from '../lib/analyzer.js'
import {
  PageHeader, ErrorNote, Disclaimer, RiskGauge, ScanOverlay, HighlightedText, SourceBadge, SeverityChip, toneClass, sevTone,
} from '../components/ui.jsx'

const STEPS = [
  'Normalising text and language',
  'Matching urgency and pressure patterns',
  'Looking for OTP / PIN / password requests',
  'Checking payment instructions',
  'Testing impersonation signals',
  'Inspecting links inside the message',
  'Computing explainable risk score',
]

export default function MessageXRay() {
  const { query } = useRouter()
  const { state, addScan } = useStore()
  const [text, setText] = useState('')
  const [phase, setPhase] = useState('input') // input | scanning | result
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [open, setOpen] = useState({})
  const [active, setActive] = useState(null)
  const [filter, setFilter] = useState('all')
  const [activeSample, setActiveSample] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const id = query.get('sample')
    const s = SAMPLES.find((x) => x.id === id)
    if (s) { setText(s.text); setActiveSample(s.id) }
    else if (state.demo && !text) { setText(SAMPLES[0].text); setActiveSample(SAMPLES[0].id) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.get('sample'), state.demo])

  const warnings = useMemo(() => detectSensitivePaste(text), [text])

  const start = () => {
    setError('')
    const r = analyzeMessage(text)
    if (r.error) { setError(r.error); return }
    setResult(r)
    setOpen({})
    setFilter('all')
    setPhase('scanning')
  }

  const finish = useCallback(() => {
    setPhase('result')
    if (!state.demo && result) {
      // Save a short preview only. Mask digit runs so no card numbers / OTPs are kept in history.
      const preview = result.text.replace(/\d{4,}/g, '••••').slice(0, 90)
      addScan({ type: 'message', preview, score: result.score, level: result.level.label, tone: result.level.color })
    }
  }, [result, state.demo, addScan])

  const reset = () => { setPhase('input'); setResult(null); setActive(null); setCopied(false) }

  const copySummary = async () => {
    if (!result) return
    const lines = [
      'SCAMSAATHI evidence summary (heuristic, informational only)',
      `Date: ${new Date(result.analyzedAt).toLocaleString('en-IN')}`,
      `Risk score: ${result.score}/100 (${result.level.label})`,
      '',
      'Message:', result.text, '',
      'Warning signs found:',
      ...(result.findings.length ? result.findings.map((f) => `- ${f.title} [${f.severity}]`) : ['- none matched']),
      '',
      'Not verified by any authority. To report: call 1930 (financial fraud) or file at cybercrime.gov.in',
    ].join('\n')
    try { await navigator.clipboard.writeText(lines) } catch {
      const ta = document.createElement('textarea'); ta.value = lines; document.body.appendChild(ta); ta.select()
      try { document.execCommand('copy') } catch { /* ignore */ } ta.remove()
    }
    setCopied(true); setTimeout(() => setCopied(false), 2200)
  }
  const pickSample = (s) => { setText(s.text); setActiveSample(s.id); setError(''); if (phase !== 'input') reset() }

  const segments = useMemo(() => result ? segmentText(result.text, result.highlights) : [], [result])
  const shown = result ? result.findings.filter((f) => filter === 'all' || f.severity === filter) : []

  return (
    <div>
      <PageHeader eyebrow="Message X-Ray" title="Scan a suspicious message"
        subtitle="Paste an SMS, WhatsApp, Telegram or email text. Analysis runs entirely in your browser using named, explainable rules. Nothing is uploaded." />

      <AnimatePresence mode="wait">
        {phase === 'input' && (
          <motion.div key="in" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div className="glass p-4 sm:p-5">
              <label htmlFor="msg" className="label">Message text</label>
              <textarea id="msg" value={text} onChange={(e) => { setText(e.target.value); setActiveSample(null) }} rows={9} maxLength={6000}
                placeholder="Paste the suspicious message here…" className="field mt-2 resize-y font-mono text-[13px] leading-6" />
              <div className="mt-1.5 flex justify-between text-[11px] text-slate-500"><span>{text.length}/6000</span><span>Never paste real OTPs, PINs or passwords</span></div>

              {warnings.length > 0 && (
                <div className="mt-3 flex gap-2 rounded-xl border border-warn/30 bg-warn/10 p-3 text-xs text-amber-200">
                  <ShieldAlert size={16} className="mt-0.5 shrink-0" />
                  <p>Your text contains {warnings.join(' and ')}. Please remove real sensitive values before scanning, and never share them with anyone. Scan history masks long digit runs.</p>
                </div>
              )}
              <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={start} className="btn-primary px-5"><ScanSearch size={17} /> Scan message</button>
                <button onClick={() => { setText(''); setError(''); setActiveSample(null) }} className="btn-ghost" disabled={!text}><Eraser size={16} /> Clear</button>
              </div>
            </div>

            <div className="glass p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-base font-semibold text-white">Try a sample</h2><SourceBadge kind="sample" /></div>
              <p className="mb-3 text-xs text-slate-500">Fictional messages written for training.</p>
              <div className="space-y-2">
                {SAMPLES.map((s) => (
                  <button key={s.id} onClick={() => pickSample(s)} aria-pressed={activeSample === s.id}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition ${activeSample === s.id ? 'border-cy-400/50 bg-cy-400/10 text-white' : 'border-white/[0.07] bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'}`}>
                    <span>{s.label}</span><span className="chip border-white/10 text-slate-400">{s.tag}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'scanning' && (
          <motion.div key="scan" exit={{ opacity: 0 }} className="mx-auto max-w-xl">
            <ScanOverlay steps={STEPS} onDone={finish} />
          </motion.div>
        )}

        {phase === 'result' && result && (
          <motion.div key="res" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
              <div className="glass flex flex-col items-center p-6 text-center">
                <RiskGauge score={result.score} level={result.level} />
                <div className={`chip mt-5 ${toneClass[result.level.color].bg} ${toneClass[result.level.color].border} ${toneClass[result.level.color].text}`}>{result.level.label}</div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{result.summary}</p>
                <div className="mt-4"><SourceBadge kind="heuristic" /></div>
                <button onClick={reset} className="btn-ghost mt-5 w-full"><Wand2 size={15} /> Scan another</button>
              </div>

              <div className="space-y-6">
                <div className="glass p-5">
                  <h2 className="mb-3 font-display text-base font-semibold text-white">Message with warning signs highlighted</h2>
                  <HighlightedText segments={segments} onHover={(h) => setActive(h?.ruleId ?? null)} activeId={active} />
                  <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-slate-500">
                    <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-danger/60" />High</span>
                    <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-warn/60" />Medium</span>
                    <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-cy-400/50" />Low</span>
                  </div>
                </div>

                {Object.keys(result.categories).length > 0 && (
                  <div className="glass p-5">
                    <h2 className="mb-3 font-display text-base font-semibold text-white">Where the risk comes from</h2>
                    <div className="space-y-2.5">
                      {Object.entries(result.categories).sort((a, b) => b[1] - a[1]).map(([k, v]) => {
                        const c = CATEGORIES[k]; const pct = Math.min(100, v)
                        return (
                          <div key={k}>
                            <div className="mb-1 flex justify-between text-xs"><span className="text-slate-300">{c.label}</span><span className="font-mono text-slate-500">{v}</span></div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><motion.div className="h-full rounded-full" style={{ background: toneClass[c.color].hex }} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.7 }} /></div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="glass p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-white">Detected warning signs <span className="text-slate-500">({result.findings.length})</span></h2>
                {result.findings.length > 0 && (
                  <div className="flex gap-1.5" role="group" aria-label="Filter by severity">
                    {['all', 'high', 'medium', 'low'].map((f) => (
                      <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ${filter === f ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white'}`}>{f}</button>
                    ))}
                  </div>
                )}
              </div>

              {result.findings.length === 0 ? (
                <div className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
                  <ShieldCheck className="mt-0.5 shrink-0 text-em-400" size={18} />
                  <p>No known scam patterns matched. This does <b>not</b> mean the message is safe. Verify any request involving money, codes or links through an official channel.</p>
                </div>
              ) : shown.length === 0 ? (
                <p className="text-sm text-slate-500">No {filter}-severity findings.</p>
              ) : (
                <ul className="space-y-2.5">
                  {shown.map((f) => {
                    const t = toneClass[sevTone[f.severity]]
                    const isOpen = open[f.id] ?? f.severity === 'high'
                    return (
                      <li key={f.id} className={`rounded-xl border ${t.border} ${t.bg}`} onMouseEnter={() => setActive(f.id)} onMouseLeave={() => setActive(null)}>
                        <button className="flex w-full items-center gap-3 px-4 py-3 text-left" onClick={() => setOpen((o) => ({ ...o, [f.id]: !isOpen }))} aria-expanded={isOpen}>
                          <span className={`font-mono text-sm font-bold ${t.text}`}>+{f.weight}</span>
                          <span className="flex-1 text-sm font-medium text-white">{f.title}</span>
                          <span className="hidden sm:inline"><SeverityChip sev={f.severity} /></span>
                          <ChevronDown size={16} className={`text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && (
                          <div className="space-y-3 border-t border-white/[0.06] px-4 py-3 text-sm">
                            <p className="leading-relaxed text-slate-300">{f.detail}</p>
                            {f.evidence?.length > 0 && (
                              <div><div className="label mb-1.5">Matched text</div>
                                <div className="flex flex-wrap gap-1.5">{f.evidence.slice(0, 4).map((e, i) => <code key={i} className="max-w-full truncate rounded bg-black/30 px-2 py-0.5 text-xs text-slate-300">{e}</code>)}</div>
                              </div>)}
                            <div className="flex items-start gap-2 text-xs text-slate-400"><Lightbulb size={14} className="mt-0.5 shrink-0 text-cy-400" />{f.advice}</div>
                            <SourceBadge kind="heuristic" />
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
              {result.combos.length > 0 && (
                <div className="mt-4 rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-red-200">
                  <b>Dangerous combinations: </b>{result.combos.map((c) => `${c.label} (+${c.bonus})`).join(', ')}
                </div>
              )}
              <p className="mt-4 text-[11px] text-slate-500">Score method: each finding has a weight; weights are combined with diminishing returns so many small signals add up but never exceed 100.</p>
            </div>

            {result.links.length > 0 && (
              <div className="glass p-5">
                <h2 className="mb-3 font-display text-base font-semibold text-white">Links found</h2>
                <ul className="space-y-2">
                  {result.links.map((l) => (
                    <li key={l.text} className="flex flex-wrap items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-xs">
                      <Link2 size={14} className="text-cy-400" />
                      <code className="min-w-0 flex-1 truncate text-slate-300">{l.text}</code>
                      <span className={`font-mono font-bold ${toneClass[l.level.color].text}`}>{l.score}</span>
                      <Link to={`/url?u=${encodeURIComponent(l.text)}`} className="text-cy-400 hover:underline">Inspect</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="glass p-5">
              <h2 className="mb-3 font-display text-base font-semibold text-white">What to do now</h2>
              <ol className="space-y-2.5">
                {result.recommendations.map((r, i) => (
                  <li key={i} className="flex gap-3 text-sm text-slate-300"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cy-400/15 font-mono text-[11px] text-cy-400">{i + 1}</span>{r}</li>
                ))}
              </ol>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <SourceBadge kind="heuristic" />
                <button onClick={copySummary} className="btn-ghost px-3 py-1.5 text-xs">{copied ? <Check size={14} className="text-em-400" /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy evidence summary'}</button>
                <Link to="/help" className="text-xs text-cy-400 hover:underline">Lost money? See India Cyber Help →</Link>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">The summary lists the warning signs found. It includes the message text, so remove personal details before sharing it.</p>
            </div>
            <Disclaimer />
          </motion.div>
        )}
      </AnimatePresence>
      {phase === 'input' && <div className="mt-6"><Disclaimer compact /></div>}
    </div>
  )
}
