// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, cleanup, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

const go = async (hash) => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')) }

beforeEach(() => { cleanup(); localStorage.clear(); window.location.hash = '#/'; window.scrollTo = () => {} })

describe('navigation', () => {
  it('renders every route without crashing', async () => {
    const routes = [
      ['/', /Before You Trust It/i], ['/xray', /Scan a suspicious message/i], ['/url', /Inspect a link/i],
      ['/detective', /Scam Detective Mode/i], ['/simulator', /Practise before/i], ['/academy', /Short lessons/i],
      ['/help', /Where to report/i], ['/profile', /Your progress/i],
    ]
    render(<App />)
    for (const [r, re] of routes) {
      await go('#' + r)
      await waitFor(() => expect(screen.getAllByText(re).length).toBeGreaterThan(0), { timeout: 4000 })
    }
  })
  it('shows a not-found state', async () => {
    render(<App />)
    await go('#/nope')
    await waitFor(() => expect(screen.getByText(/Page not found/i)).toBeTruthy())
  })
})

describe('message x-ray', () => {
  it('errors on empty, scans a sample, shows score and saves history', async () => {
    const user = userEvent.setup()
    render(<App />); await go('#/xray')
    await screen.findByLabelText('Message text')
    await user.click(screen.getByRole('button', { name: /scan message/i }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /Fake bank KYC/i }))
    await user.click(screen.getByRole('button', { name: /scan message/i }))
    await screen.findByText(/Detected warning signs/i, {}, { timeout: 6000 })
    expect(screen.getByText(/out of 100/i)).toBeTruthy()
    const saved = JSON.parse(localStorage.getItem('scamsaathi.v1'))
    expect(saved.scans.length).toBe(1)
    expect(saved.scans[0].score).toBeGreaterThan(60)
  }, 15000)
})

describe('url inspector', () => {
  it('flags and never says safe', async () => {
    const user = userEvent.setup()
    render(<App />); await go('#/url')
    const input = await screen.findByLabelText('URL')
    await user.type(input, 'https://www.sbi.co.in/')
    await user.click(screen.getByRole('button', { name: /inspect url/i }))
    await screen.findByText(/does not mean this link is safe/i, {}, { timeout: 6000 })
  }, 15000)
  it('rejects invalid input', async () => {
    const user = userEvent.setup()
    render(<App />); await go('#/url')
    const input = await screen.findByLabelText('URL')
    await user.type(input, 'not a url')
    await user.click(screen.getByRole('button', { name: /inspect url/i }))
    expect(await screen.findByRole('alert')).toBeTruthy()
  })
})

describe('academy quiz', () => {
  it('evaluates answers and saves progress', async () => {
    const user = userEvent.setup()
    render(<App />); await go('#/academy')
    await user.click(await screen.findByText('OTP safety'))
    await user.click(screen.getByRole('button', { name: /take the quiz/i }))
    for (const text of ['Refuse. Check the order in the app', 'Someone may be trying to access your account', 'No one']) {
      await user.click(await screen.findByText(text))
      await user.click(await screen.findByRole('button', { name: /next question|see results/i }))
    }
    await screen.findByText('3/3')
    const saved = JSON.parse(localStorage.getItem('scamsaathi.v1'))
    expect(saved.quizzes.otp.best).toBe(3)
    expect(saved.lessons.otp.done).toBe(true)
  }, 15000)
})

describe('simulator + detective + profile', () => {
  it('simulator evaluates the choice', async () => {
    const user = userEvent.setup()
    render(<App />); await go('#/simulator')
    await user.click(await screen.findByText('Fake internship offer'))
    await user.click(await screen.findByText(/Check the company on its official website/i))
    await screen.findByText(/safe choice/i)
    expect(JSON.parse(localStorage.getItem('scamsaathi.v1')).simulator.internship.correct).toBe(true)
  })
  it('detective reveals evidence and produces a report', async () => {
    const user = userEvent.setup()
    render(<App />); await go('#/detective')
    await user.click(await screen.findByText(/Case #01/i))
    await user.click(await screen.findByRole('button', { name: /Reveal all clues/i }))
    await user.click(screen.getByRole('button', { name: /Close case/i }))
    await screen.findByText(/Final risk report/i)
    expect(JSON.parse(localStorage.getItem('scamsaathi.v1')).cases.c1.found).toBe(6)
  })
  it('profile clears history', async () => {
    const user = userEvent.setup()
    localStorage.setItem('scamsaathi.v1', JSON.stringify({ scans: [{ id: 'x', type: 'url', preview: 'evil.test', score: 50, level: 'Elevated', tone: 'warn', ts: Date.now() }] }))
    render(<App />); await go('#/profile')
    await screen.findByText(/Your progress, kept/i)
    await screen.findByText('evil.test')
    await user.click(screen.getByRole('button', { name: /clear scan history/i }))
    const dlg = await screen.findByRole('dialog')
    await user.click(within(dlg).getByRole('button', { name: /clear history/i }))
    await waitFor(() => expect(screen.queryByText('evil.test')).toBeNull())
    expect(JSON.parse(localStorage.getItem('scamsaathi.v1')).scans.length).toBe(0)
  })
  it('help search filters', async () => {
    const user = userEvent.setup()
    render(<App />); await go('#/help')
    await user.type(await screen.findByLabelText(/search help/i), 'zzzzqq')
    await screen.findByText(/No resources match/i)
  })
})
