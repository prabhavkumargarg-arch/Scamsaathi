import { useMemo, useState } from 'react'
import { ExternalLink, Phone, Search, Siren, Globe2, ListChecks, Info, Building2 } from 'lucide-react'
import { HELP } from '../lib/data.js'
import { PageHeader, EmptyState, Tabs, Disclaimer } from '../components/ui.jsx'

export default function Help() {
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('all')
  const match = (r) => (r.name + ' ' + r.desc + ' ' + r.tags.join(' ')).toLowerCase().includes(q.trim().toLowerCase())
  const emergency = useMemo(() => HELP.emergency.filter(match), [q])
  const general = useMemo(() => HELP.general.filter(match), [q])
  const showE = tab === 'all' || tab === 'emergency'
  const showG = tab === 'all' || tab === 'general'
  const nothing = (!showE || emergency.length === 0) && (!showG || general.length === 0)

  return (
    <div>
      <PageHeader eyebrow="India Cyber Help" title="Where to report, and how fast"
        subtitle="Money lost in the last hours? Use the emergency route first. Everything else goes through general cybercrime reporting." />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search help resources" placeholder="Search (e.g. UPI, SIM, scholarship, bank)" className="field pl-10" /></div>
        <Tabs value={tab} onChange={setTab} tabs={[{ id: 'all', label: 'All' }, { id: 'emergency', label: 'Financial fraud' }, { id: 'general', label: 'General cybercrime' }]} />
      </div>

      {nothing ? (
        <EmptyState icon={Search} title="No resources match" body="Try a different keyword." action={<button className="btn-ghost" onClick={() => { setQ(''); setTab('all') }}>Reset</button>} />
      ) : (
        <div className="space-y-8">
          {showE && emergency.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2"><Siren size={18} className="text-danger" /><h2 className="font-display text-lg font-semibold text-white">Emergency: money was lost or is at risk</h2></div>
              <p className="mb-3 text-xs text-slate-500">Speed matters. Early reporting improves the chance of freezing the transaction.</p>
              <div className="grid gap-4 md:grid-cols-3">
                {emergency.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-danger/25 bg-danger/[0.06] p-5">
                    <div className="flex items-center gap-2 text-danger"><Phone size={16} /><span className="label text-danger">{r.kind === 'call' ? 'Call now' : 'Do this too'}</span></div>
                    <div className="mt-2 font-display text-3xl font-bold text-white">{r.code}</div>
                    <div className="mt-1 text-sm font-semibold text-slate-200">{r.name}</div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{r.desc}</p>
                    {r.tel && <a href={r.tel} className="btn-danger mt-4 w-full"><Phone size={14} /> Call {r.code}</a>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {showG && general.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2"><Globe2 size={18} className="text-cy-400" /><h2 className="font-display text-lg font-semibold text-white">General cybercrime and grievances</h2></div>
              <p className="mb-3 text-xs text-slate-500">For non-urgent reports, evidence filing, telecom fraud, bank grievances and verification.</p>
              <div className="grid gap-4 md:grid-cols-2">
                {general.map((r) => (
                  <a key={r.id} href={r.url} target="_blank" rel="noopener noreferrer" className="glass group flex flex-col p-5 transition hover:border-cy-400/30">
                    <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-2 font-semibold text-white"><Building2 size={16} className="text-cy-400" />{r.name}</div><ExternalLink size={14} className="shrink-0 text-slate-500 transition group-hover:text-cy-400" /></div>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-400">{r.desc}</p>
                    <div className="mt-3 truncate font-mono text-[11px] text-cy-400">{r.url.replace('https://', '')}</div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {tab === 'all' && !q && (
            <section className="glass p-5">
              <div className="mb-3 flex items-center gap-2"><ListChecks size={18} className="text-em-400" /><h2 className="font-display text-lg font-semibold text-white">If you have been scammed: first 6 steps</h2></div>
              <ol className="space-y-2.5">{HELP.steps.map((s, i) => <li key={i} className="flex gap-3 text-sm text-slate-300"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-em-400/15 font-mono text-[11px] text-em-400">{i + 1}</span>{s}</li>)}</ol>
            </section>
          )}
        </div>
      )}

      <div className="mt-8 space-y-3">
        <div className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-slate-400"><Info size={16} className="mt-0.5 shrink-0 text-cy-400" />
          <p>These are government or regulator resources. Details such as numbers and web addresses can change, so confirm them on the official site. Type the address yourself rather than following links in messages, and be wary of "helpline" numbers found in search ads.</p></div>
        <Disclaimer compact />
      </div>
    </div>
  )
}
