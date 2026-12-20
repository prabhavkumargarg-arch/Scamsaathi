import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Fish, Key, Wallet, Brain, ShieldCheck, Search, CheckCircle2, XCircle, Clock, BookOpen, RotateCcw, Award } from 'lucide-react'
import { LESSONS } from '../lib/data.js'
import { useStore } from '../lib/store.jsx'
import { PageHeader, EmptyState, ProgressBar, Tabs, Disclaimer } from '../components/ui.jsx'

const ICONS = { fish: Fish, key: Key, wallet: Wallet, brain: Brain, shield: ShieldCheck }

export default function Academy() {
  const { state, completeLesson, recordQuiz, lessonsDone } = useStore()
  const [id, setId] = useState(null)
  const [q, setQ] = useState('')
  const [level, setLevel] = useState('all')

  const lesson = LESSONS.find((l) => l.id === id)
  const levels = ['all', ...Array.from(new Set(LESSONS.map((l) => l.level)))]
  const list = useMemo(() => LESSONS.filter((l) =>
    (level === 'all' || l.level === level) &&
    (l.title + ' ' + l.summary).toLowerCase().includes(q.trim().toLowerCase())), [q, level])

  if (lesson) return <LessonView key={lesson.id} lesson={lesson} onBack={() => setId(null)} done={!!state.lessons[lesson.id]?.done} demo={state.demo}
    onComplete={() => !state.demo && completeLesson(lesson.id)} onQuiz={(s, t) => !state.demo && recordQuiz(lesson.id, s, t)} best={state.quizzes[lesson.id]} />

  return (
    <div>
      <PageHeader eyebrow="Cyber Academy" title="Short lessons. Real protection."
        subtitle="Five focused lessons with quizzes. Finish them all to build a strong security habit." />
      <div className="glass mb-6 p-4">
        <div className="mb-1 flex justify-between text-xs text-slate-400"><span>Lessons completed</span><span>{lessonsDone}/{LESSONS.length}</span></div>
        <ProgressBar value={(lessonsDone / LESSONS.length) * 100} tone="em" label="Lessons completed" />
      </div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lessons (e.g. UPI, password)" aria-label="Search lessons" className="field pl-10" /></div>
        <Tabs value={level} onChange={setLevel} tabs={levels.map((l) => ({ id: l, label: l === 'all' ? 'All' : l }))} />
      </div>
      {list.length === 0 ? (
        <EmptyState icon={Search} title="No lessons match" body="Try a different word or reset the filter." action={<button className="btn-ghost" onClick={() => { setQ(''); setLevel('all') }}>Reset filters</button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((l) => {
            const Icon = ICONS[l.icon] || BookOpen
            const done = state.lessons[l.id]?.done
            const qz = state.quizzes[l.id]
            return (
              <motion.button key={l.id} layout whileHover={{ y: -3 }} onClick={() => setId(l.id)} className="glass flex flex-col p-5 text-left transition hover:border-cy-400/30">
                <div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-cy-400/10 text-cy-400"><Icon size={20} /></span>
                  {done && <span className="chip border-em-400/30 bg-em-400/10 text-em-400"><CheckCircle2 size={12} /> Done</span>}</div>
                <h2 className="mt-3 font-display text-base font-semibold text-white">{l.title}</h2>
                <p className="mt-1 flex-1 text-sm text-slate-400">{l.summary}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span className="flex items-center gap-1"><Clock size={12} />{l.minutes} min · {l.level}</span>
                  {qz && <span className="text-cy-400">Best {qz.best}/{qz.total}</span>}</div>
              </motion.button>
            )
          })}
        </div>
      )}
      <div className="mt-6"><Disclaimer compact /></div>
    </div>
  )
}

function LessonView({ lesson, onBack, done, onComplete, onQuiz, best, demo }) {
  const [mode, setMode] = useState('read')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const [finished, setFinished] = useState(false)
  const total = lesson.quiz.length
  const score = answers.filter((a, i) => a === lesson.quiz[i].a).length

  const startQuiz = () => { setMode('quiz'); setStep(0); setAnswers([]); setFinished(false) }
  const answer = (i) => { if (answers[step] !== undefined) return; setAnswers((a) => { const n = [...a]; n[step] = i; return n }) }
  const next = () => {
    if (step + 1 >= total) {
      setFinished(true)
      const final = answers.filter((a, i) => a === lesson.quiz[i].a).length
      onQuiz(final, total)
      if (final >= Math.ceil(total * 0.6)) onComplete()
    } else setStep(step + 1)
  }
  const cur = lesson.quiz[step]
  const chosen = answers[step]

  return (
    <div>
      <PageHeader eyebrow={`Cyber Academy · ${lesson.level}`} title={lesson.title} subtitle={lesson.summary}
        right={<button onClick={onBack} className="btn-ghost self-start text-xs">← All lessons</button>} />
      <Tabs value={mode} onChange={(m) => (m === 'quiz' ? startQuiz() : setMode('read'))} tabs={[{ id: 'read', label: 'Lesson' }, { id: 'quiz', label: `Quiz (${total})` }]} />

      <AnimatePresence mode="wait">
        {mode === 'read' ? (
          <motion.div key="read" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 space-y-4">
            {lesson.sections.map((s, i) => (
              <motion.section key={s.h} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass p-5">
                <h2 className="font-display text-lg font-semibold text-white">{s.h}</h2>
                {s.p && <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.p}</p>}
                {s.list && <ul className="mt-3 space-y-2">{s.list.map((x) => <li key={x} className="flex gap-2.5 text-sm text-slate-300"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cy-400" />{x}</li>)}</ul>}
              </motion.section>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => { onComplete() }} disabled={done} className="btn-ghost">{done ? <><CheckCircle2 size={15} className="text-em-400" /> Completed</> : 'Mark lesson complete'}</button>
              <button onClick={startQuiz} className="btn-primary">Take the quiz</button>
              {best && <span className="text-xs text-slate-500">Best score: {best.best}/{best.total}</span>}
            </div>
            {demo && <p className="text-xs text-warn">Demo mode: progress is not saved.</p>}
          </motion.div>
        ) : (
          <motion.div key="quiz" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5">
            {!finished ? (
              <div className="glass p-5 sm:p-6">
                <div className="mb-4 flex justify-between text-xs text-slate-400"><span>Question {step + 1} of {total}</span><span>{answers.filter((a, i) => a === lesson.quiz[i].a).length} correct</span></div>
                <ProgressBar value={(step / total) * 100} label="Quiz progress" />
                <h2 className="mt-5 font-display text-lg font-semibold text-white">{cur.q}</h2>
                <div className="mt-4 space-y-2.5">
                  {cur.o.map((opt, i) => {
                    const reveal = chosen !== undefined
                    const isRight = i === cur.a
                    const cls = !reveal ? 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07]' : isRight ? 'border-em-400/50 bg-em-400/10' : chosen === i ? 'border-danger/50 bg-danger/10' : 'border-white/[0.05] opacity-60'
                    return (
                      <button key={i} onClick={() => answer(i)} disabled={reveal} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm text-slate-100 transition ${cls}`}>
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/15 font-mono text-[11px] text-slate-400">{reveal && isRight ? <CheckCircle2 size={16} className="text-em-400" /> : reveal && chosen === i ? <XCircle size={16} className="text-danger" /> : String.fromCharCode(65 + i)}</span>{opt}
                      </button>
                    )
                  })}
                </div>
                {chosen !== undefined && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
                    <p className={`rounded-xl border p-3 text-sm ${chosen === cur.a ? 'border-em-400/30 bg-em-400/10 text-emerald-100' : 'border-warn/30 bg-warn/10 text-amber-100'}`}>{chosen === cur.a ? 'Correct. ' : 'Not quite. '}{cur.why}</p>
                    <button onClick={next} className="btn-primary mt-4">{step + 1 >= total ? 'See results' : 'Next question'}</button>
                  </motion.div>
                )}
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="glass p-8 text-center">
                <Award size={40} className={`mx-auto ${score >= Math.ceil(total * 0.6) ? 'text-em-400' : 'text-warn'}`} />
                <div className="mt-3 font-display text-4xl font-bold text-white">{score}/{total}</div>
                <p className="mt-2 text-sm text-slate-400">{score === total ? 'Perfect score. You are scam-aware!' : score >= Math.ceil(total * 0.6) ? 'Good work. Lesson marked as complete.' : 'Review the lesson and try again. You need at least 60% to complete it.'}</p>
                {demo && <p className="mt-2 text-xs text-warn">Demo mode: this score was not saved.</p>}
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button onClick={startQuiz} className="btn-ghost"><RotateCcw size={15} /> Retake</button>
                  <button onClick={() => setMode('read')} className="btn-ghost">Review lesson</button>
                  <button onClick={onBack} className="btn-primary">All lessons</button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
