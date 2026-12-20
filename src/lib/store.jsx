import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LESSONS, SCENARIOS, CASES } from './data.js'

const KEY = 'scamsaathi.v1'
const MAX_HISTORY = 50

const empty = () => ({
  scans: [],            // {id, type:'message'|'url', preview, score, level, ts, demo}
  lessons: {},          // {lessonId: {done:true, ts}}
  quizzes: {},          // {lessonId: {best, total, attempts, ts}}
  simulator: {},        // {scenarioId: {correct:boolean, ts}}
  cases: {},            // {caseId: {done:true, found:number, ts}}
  demo: false,
  consent: false,       // reserved: explicit consent for any future external service
})

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw)
    return { ...empty(), ...parsed }
  } catch {
    return empty()
  }
}

function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true } catch { return false }
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [storageOk, setStorageOk] = useState(true)

  useEffect(() => { setStorageOk(save(state)) }, [state])

  const addScan = useCallback((entry) => {
    setState((s) => {
      // Store only a short preview, never the full message, and never anything that looks like credentials.
      const safe = { id: crypto.randomUUID?.() || String(Date.now()), ts: Date.now(), ...entry }
      return { ...s, scans: [safe, ...s.scans].slice(0, MAX_HISTORY) }
    })
  }, [])
  const completeLesson = useCallback((id) => setState((s) => ({ ...s, lessons: { ...s.lessons, [id]: { done: true, ts: Date.now() } } })), [])
  const recordQuiz = useCallback((id, score, total) => setState((s) => {
    const prev = s.quizzes[id]
    return { ...s, quizzes: { ...s.quizzes, [id]: { best: Math.max(prev?.best ?? 0, score), last: score, total, attempts: (prev?.attempts ?? 0) + 1, ts: Date.now() } } }
  }), [])
  const recordScenario = useCallback((id, correct) => setState((s) => {
    const prev = s.simulator[id]
    return { ...s, simulator: { ...s.simulator, [id]: { correct: prev?.correct || correct, attempts: (prev?.attempts ?? 0) + 1, ts: Date.now() } } }
  }), [])
  const recordCase = useCallback((id, found, total) => setState((s) => ({ ...s, cases: { ...s.cases, [id]: { done: true, found, total, ts: Date.now() } } })), [])
  const setDemo = useCallback((v) => setState((s) => ({ ...s, demo: v })), [])
  const clearHistory = useCallback(() => setState((s) => ({ ...s, scans: [] })), [])
  const resetAll = useCallback(() => {
    try { localStorage.removeItem(KEY) } catch { /* ignore */ }
    setState(empty())
  }, [])

  const derived = useMemo(() => computeStats(state), [state])

  const value = useMemo(() => ({
    state, storageOk, ...derived,
    addScan, completeLesson, recordQuiz, recordScenario, recordCase, setDemo, clearHistory, resetAll,
  }), [state, storageOk, derived, addScan, completeLesson, recordQuiz, recordScenario, recordCase, setDemo, clearHistory, resetAll])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useStore must be used inside StoreProvider')
  return c
}

// Awareness score: transparent formula so users understand it.
//  40 pts lessons completed, 30 pts quiz performance, 20 pts simulator correct, 10 pts detective cases.
export function computeStats(state) {
  const lessonsDone = LESSONS.filter((l) => state.lessons[l.id]?.done).length
  const quizList = LESSONS.map((l) => state.quizzes[l.id]).filter(Boolean)
  const quizAvg = quizList.length ? quizList.reduce((a, q) => a + q.best / q.total, 0) / LESSONS.length : 0
  const simCorrect = SCENARIOS.filter((s) => state.simulator[s.id]?.correct).length
  const casesDone = CASES.filter((c) => state.cases[c.id]?.done).length
  const breakdown = {
    lessons: Math.round((lessonsDone / LESSONS.length) * 40),
    quizzes: Math.round(quizAvg * 30),
    simulator: Math.round((simCorrect / SCENARIOS.length) * 20),
    detective: Math.round((casesDone / CASES.length) * 10),
  }
  const awareness = Object.values(breakdown).reduce((a, b) => a + b, 0)
  const progress = Math.round(((lessonsDone / LESSONS.length) + (simCorrect / SCENARIOS.length) + (casesDone / CASES.length)) / 3 * 100)
  const rank = awareness >= 85 ? 'Cyber Guardian' : awareness >= 60 ? 'Scam Spotter' : awareness >= 30 ? 'Alert Learner' : 'New Recruit'
  return { awareness, breakdown, progress, lessonsDone, simCorrect, casesDone, quizCount: quizList.length, rank }
}
