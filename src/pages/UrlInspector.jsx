import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eraser, Globe, Info, Link2, ShieldQuestion, Lock, Unlock } from 'lucide-react'
import { useRouter } from '../lib/router.jsx'
import { useStore } from '../lib/store.jsx'
import { inspectUrl } from '../lib/urlInspector.js'
import { PageHeader, ErrorNote, Disclaimer, RiskGauge, ScanOverlay, SourceBadge, SeverityChip, toneClass, sevTone } from '../components/ui.jsx'

const EXAMPLES = [
  { label: 'Brand look-alike', url: 'https://secure-login.hdfcbank.com.account-verify.xyz/kyc' },
  { label: 'IP-based link', url: 'http://185.220.101.4/login/update' },
  { label: 'Shortened link', url: 'https://bit.ly/parcel-fix-29' },
  { label: '"@" trick', url: 'https://www.sbi.co.in@claim-reward.top/' },
  { label: 'Plain HTTP', url: 'http://paytm-cashback-offer.in/claim' },
  { label: 'Official-style (no flags)', url: 'https://www.sbi.co.in/' },
]
const STEPS = ['Parsing the address', 'Reading the domain right-to-left', 'Checking protocol and port', 'Looking for hidden-destination tricks', 'Comparing with commonly impersonated brands', 'Scoring findings']

export default function UrlInspector() {
  const { query } = useRouter()
  const { state, addScan } = useStore()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [phase, setPhase] = useState('input')
  const [result, setResult] = useState(null)

  useEffect(() => {
    const u = query.get('u')
    if (u) { setValue(u); setPhase('input'); setResult(null) }
    else if (state.demo && !value) setValue(EXAMPLES[0].url)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.get('u'), state.demo])

  const run = () => {
    setError('')
    const r = inspectUrl(value)
    if (r.error) { setError(r.error); return }
    setResult(r); setPhase('scanning')
  }

  const done = useCallback(() => {
    setPhase('result')
    if (!state.demo && result) addScan({ type: 'url', preview: result.host + (result.path !== '/' ? result.path : ''), score: result.score, level: result.level.label, tone: result.level.color })
  }, [result, state.demo, addScan])

  const reset = () => { setPhase('input'); setResult(null) }

  return (
    <div>
      <PageHeader eyebrow="URL Inspector" title="Inspect a link before you open it"
        subtitle="Checks the address itself for suspicious patterns. The page is never visited, so nothing is loaded or sent." />

      <AnimatePresence mode="wait">
        {phase === 'input' && (
          <motion.div key="in" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div className="glass p-4 sm:p-5">
              <label htmlFor="url" className="label">URL</label>
              <div className="relative mt-2">
                <Globe size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input id="url" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false}
                  placeholder="https://example.com/login" className="field pl-10 font-mono" />
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Do not paste links that contain personal tokens or passwords.</p>
              <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={run} className="btn-primary px-5"><Link2 size={16} /> Inspect URL</button>
                <button onClick={() => { setValue(''); setError('') }} className="btn-ghost" disabled={!value}><Eraser size={16} /> Clear</button>
              </div>
            </div>
            <div className="glass p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-base font-semibold text-white">Try an example</h2><SourceBadge kind="sample" /></div>
              <p className="mb-3 text-xs text-slate-500">Fictional or reserved-style addresses for practice.</p>
              <div className="space-y-2">
                {EXAMPLES.map((e) => (
                  <button key={e.url} onClick={() => { setValue(e.url); setError('') }} className="w-full rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5 text-left transition hover:bg-white/[0.07]">
                    <div className="text-sm text-slate-200">{e.label}</div>
                    <div className="truncate font-mono text-[11px] text-slate-500">{e.url}</div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'scanning' && <motion.div key="s" exit={{ opacity: 0 }} className="mx-auto max-w-xl"><ScanOverlay steps={STEPS} duration={1800} onDone={done} /></motion.div>}

        {phase === 'result' && result && (
          <motion.div key="r" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
              <div className="glass flex flex-col items-center p-6 text-center">
                <RiskGauge score={result.score} level={result.level} />
                <div className={`chip mt-5 ${toneClass[result.level.color].bg} ${toneClass[result.level.color].border} ${toneClass[result.level.color].text}`}>{result.level.label}</div>
                <div className="mt-4"><SourceBadge kind="heuristic" /></div>
                <button onClick={reset} className="btn-ghost mt-5 w-full">Inspect another</button>
              </div>

              <div className="space-y-6">
                <div className="glass p-5">
                  <h2 className="mb-3 font-display text-base font-semibold text-white">Anatomy of the address</h2>
                  <div className="overflow-x-auto rounded-xl bg-black/30 p-4 font-mono text-sm">
                    <span className={result.protocol === 'https:' ? 'text-em-400' : 'text-warn'}>{result.protocol}//</span>
                    <span className="text-slate-500">{result.host.slice(0, Math.max(0, result.host.length - result.registrable.length))}</span>
                    <span className="rounded bg-cy-400/15 px-1 text-cy-300">{result.registrable}</span>
                    <span className="text-slate-500">{result.path}</span>
                  </div>
                  <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                    <div className="flex items-center gap-2 text-slate-400">{result.protocol === 'https:' ? <Lock size={14} className="text-em-400" /> : <Unlock size={14} className="text-warn" />}{result.protocol === 'https:' ? 'Encrypted connection (HTTPS)' : 'Not encrypted (HTTP)'}</div>
                    <div className="text-slate-400">The highlighted part is the real owner of the address: <b className="text-cy-300">{result.registrable}</b></div>
                  </div>
                  <p className="mt-3 text-[11px] text-slate-500">HTTPS only means the connection is encrypted. Scam sites use HTTPS too.</p>
                </div>

                <div className="glass p-5">
                  <h2 className="mb-3 font-display text-base font-semibold text-white">Findings <span className="text-slate-500">({result.findings.filter((f) => f.weight > 0).length})</span></h2>
                  {result.noFlags ? (
                    <div className="flex gap-3 rounded-xl border border-cy-400/30 bg-cy-400/10 p-4 text-sm text-slate-200">
                      <ShieldQuestion size={20} className="mt-0.5 shrink-0 text-cy-400" />
                      <div>
                        <p className="font-semibold text-white">No suspicious pattern found. That does not mean this link is safe.</p>
                        <p className="mt-1 text-slate-400">This tool only recognises address patterns. It cannot know if the page behind a clean-looking link is malicious, newly created or hacked. Type the official address yourself, and never enter OTPs, PINs or passwords after following a message link.</p>
                      </div>
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {result.findings.map((f) => {
                        const t = toneClass[sevTone[f.severity]]
                        return (
                          <li key={f.id} className={`rounded-xl border ${t.border} ${t.bg} px-4 py-3`}>
                            <div className="flex items-center gap-3"><span className="flex-1 text-sm font-medium text-white">{f.title}</span>{f.weight > 0 && <span className={`font-mono text-sm font-bold ${t.text}`}>+{f.weight}</span>}<SeverityChip sev={f.severity} /></div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{f.detail}</p>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </div>
            <div className="glass flex gap-3 p-4 text-xs leading-relaxed text-slate-400"><Info size={16} className="mt-0.5 shrink-0 text-cy-400" /><p><b className="text-slate-200">Not verified threat intelligence.</b> SCAMSAATHI does not check this URL against live blocklists or visit the page. For a second opinion use your browser's built-in warnings and official reporting portals (see India Cyber Help).</p></div>
            <Disclaimer />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
