import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion'
import { AlertTriangle, Brain, CheckCircle2, Cpu, FlaskConical, Info, ShieldAlert, X } from 'lucide-react'
import { DISCLAIMER } from '../lib/data.js'

export const toneClass = {
  danger: { text: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/30', hex: '#ff5c6c' },
  warn: { text: 'text-warn', bg: 'bg-warn/10', border: 'border-warn/30', hex: '#f5b83d' },
  em: { text: 'text-em-400', bg: 'bg-em-400/10', border: 'border-em-400/30', hex: '#34e0a1' },
  cy: { text: 'text-cy-400', bg: 'bg-cy-400/10', border: 'border-cy-400/30', hex: '#38d9f5' },
}

export const sevTone = { high: 'danger', medium: 'warn', low: 'cy', info: 'cy' }

export function PageHeader({ eyebrow, title, subtitle, right }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="label mb-2 text-cy-400">{eyebrow}</div>}
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

// Source labels: clearly separate heuristic findings, AI-generated suggestions and verified threat intelligence.
export const SOURCES = {
  heuristic: { label: 'Heuristic finding', icon: Cpu, tone: 'cy', tip: 'Produced by transparent rules running in your browser.' },
  ai: { label: 'AI-generated suggestion', icon: Brain, tone: 'warn', tip: 'General advice written by an AI. Not a verification.' },
  intel: { label: 'Verified threat intel', icon: ShieldAlert, tone: 'em', tip: 'Confirmed by an external authority.' },
  sample: { label: 'Sample data', icon: FlaskConical, tone: 'warn', tip: 'Fictional example for training. Not a live threat.' },
}

export function SourceBadge({ kind = 'heuristic', className = '' }) {
  const s = SOURCES[kind]
  const t = toneClass[s.tone]
  const Icon = s.icon
  return (
    <span title={s.tip} className={`chip ${t.bg} ${t.border} ${t.text} ${className}`}>
      <Icon size={12} /> {s.label}
    </span>
  )
}

export function SeverityChip({ sev }) {
  const t = toneClass[sevTone[sev] || 'cy']
  const label = sev === 'high' ? 'High' : sev === 'medium' ? 'Medium' : sev === 'info' ? 'Note' : 'Low'
  return <span className={`chip ${t.bg} ${t.border} ${t.text}`}>{label}</span>
}

export function Disclaimer({ compact = false }) {
  return (
    <div className={`flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] ${compact ? 'p-3' : 'p-4'} text-xs leading-relaxed text-slate-400`}>
      <Info size={16} className="mt-0.5 shrink-0 text-cy-400" />
      <p>{DISCLAIMER}</p>
    </div>
  )
}

export function EmptyState({ icon: Icon = Info, title, body, action }) {
  return (
    <div className="glass flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]"><Icon size={22} className="text-slate-400" /></div>
      <h3 className="font-display text-base font-semibold text-white">{title}</h3>
      {body && <p className="mt-1 max-w-sm text-sm text-slate-400">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorNote({ children }) {
  if (!children) return null
  return (
    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} role="alert"
      className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-sm text-danger">
      <AlertTriangle size={16} className="mt-0.5 shrink-0" /> <span>{children}</span>
    </motion.div>
  )
}

export function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(onClose, 3200)
    return () => clearTimeout(t)
  }, [toast, onClose])
  return (
    <AnimatePresence>
      {toast && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
          className="fixed inset-x-4 bottom-24 z-[60] mx-auto flex max-w-sm items-center gap-2 rounded-xl border border-white/10 bg-ink-800/95 px-4 py-3 text-sm shadow-xl backdrop-blur lg:bottom-6" role="status">
          <CheckCircle2 size={16} className="text-em-400" /> <span className="flex-1">{toast}</span>
          <button onClick={onClose} aria-label="Dismiss" className="text-slate-500 hover:text-white"><X size={14} /></button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ConfirmDialog({ open, title, body, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="glass w-full max-w-sm bg-ink-800/95 p-5" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
            <p className="mt-2 text-sm text-slate-400">{body}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-ghost" onClick={onCancel}>Cancel</button>
              <button className="btn-danger" onClick={onConfirm}>{confirmLabel}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Animated semicircle risk gauge, 0-100.
export function RiskGauge({ score = 0, level, size = 220 }) {
  const mv = useMotionValue(0)
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    const c = animate(mv, score, { duration: 1.1, ease: 'easeOut', onUpdate: (v) => setDisplay(Math.round(v)) })
    return () => c.stop()
  }, [score, mv])
  const color = toneClass[level?.color || 'cy'].hex
  const r = 80, cx = 100, cy = 100
  const arc = Math.PI * r
  const dash = (display / 100) * arc
  return (
    <div className="relative" style={{ width: size, height: size * 0.62 }} role="img" aria-label={`Risk score ${score} out of 100, ${level?.label}`}>
      <svg viewBox="0 0 200 120" className="h-full w-full">
        <defs>
          <linearGradient id="gaugeTrack" x1="0" x2="1"><stop offset="0" stopColor="#34e0a1" stopOpacity=".25" /><stop offset=".5" stopColor="#f5b83d" stopOpacity=".25" /><stop offset="1" stopColor="#ff5c6c" stopOpacity=".25" /></linearGradient>
        </defs>
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="url(#gaugeTrack)" strokeWidth="14" strokeLinecap="round" />
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${dash} ${arc}`} style={{ filter: `drop-shadow(0 0 6px ${color}66)` }} />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="font-display text-5xl font-bold leading-none text-white">{display}</div>
        <div className="mt-1 text-[11px] uppercase tracking-[0.16em] text-slate-400">out of 100</div>
      </div>
    </div>
  )
}

export function ProgressBar({ value, tone = 'cy', label }) {
  const t = toneClass[tone]
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
      <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${toneClass.cy.hex}, ${t.hex})` }} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
    </div>
  )
}

export function ScanOverlay({ steps, onDone, duration = 2200 }) {
  const [i, setI] = useState(0)
  const doneRef = useRef(false)
  useEffect(() => {
    const per = duration / steps.length
    const iv = setInterval(() => setI((p) => Math.min(p + 1, steps.length - 1)), per)
    const to = setTimeout(() => { if (!doneRef.current) { doneRef.current = true; onDone() } }, duration)
    return () => { clearInterval(iv); clearTimeout(to) }
  }, [steps.length, duration, onDone])
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass relative overflow-hidden p-6" role="status" aria-live="polite">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 animate-scan scanline" />
      <div className="relative">
        <div className="label text-cy-400">Scanning locally</div>
        <ul className="mt-4 space-y-2.5">
          {steps.map((s, idx) => (
            <li key={s} className={`flex items-center gap-2.5 text-sm transition-colors ${idx <= i ? 'text-slate-100' : 'text-slate-600'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${idx < i ? 'bg-em-400' : idx === i ? 'animate-pulse bg-cy-400' : 'bg-slate-700'}`} />
              <span className="font-mono text-xs">{s}</span>
              {idx < i && <CheckCircle2 size={14} className="ml-auto text-em-400" />}
            </li>
          ))}
        </ul>
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div className="h-full bg-gradient-to-r from-cy-400 to-em-400" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: duration / 1000, ease: 'linear' }} />
        </div>
      </div>
    </motion.div>
  )
}

const hlStyle = {
  high: 'bg-danger/20 text-red-200 decoration-danger',
  medium: 'bg-warn/20 text-amber-100 decoration-warn',
  low: 'bg-cy-400/15 text-cyan-100 decoration-cy-400',
}

export function HighlightedText({ segments, onHover, activeId }) {
  return (
    <p className="whitespace-pre-wrap break-words font-mono text-[13px] leading-7 text-slate-200">
      {segments.map((s, i) => s.hl ? (
        <mark key={i} onMouseEnter={() => onHover?.(s.hl)} onMouseLeave={() => onHover?.(null)}
          className={`rounded px-0.5 underline decoration-wavy underline-offset-4 transition ${hlStyle[s.hl.severity]} ${activeId === s.hl.ruleId ? 'ring-2 ring-white/40' : ''}`}>
          {s.text}
        </mark>
      ) : <span key={i}>{s.text}</span>)}
    </p>
  )
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="inline-flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${value === t.id ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>
          {t.label}
        </button>
      ))}
    </div>
  )
}
