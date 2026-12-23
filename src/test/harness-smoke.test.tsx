import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

function SmokeFixture() {
  return (
    <main>
      <h1>Credence test harness</h1>
    </main>
  )
}

describe('test harness', () => {
  it('renders React content with jest-dom matchers', () => {
    render(<SmokeFixture />)

    expect(screen.getByRole('heading', { name: /credence test harness/i })).toBeInTheDocument()
  })

  it('clears browser storage before the next test', () => {
    localStorage.setItem('harness-smoke-local', 'must be cleared')
    sessionStorage.setItem('harness-smoke-session', 'must be cleared')
  })

  it('starts with empty local and session storage', () => {
    expect(localStorage.getItem('harness-smoke-local')).toBeNull()
    expect(sessionStorage.getItem('harness-smoke-session')).toBeNull()
  })

  it('rejects unmocked fetch calls with the requested URL', async () => {
    await expect(fetch('/api/harness-smoke')).rejects.toThrow(
      'Unmocked fetch in test: /api/harness-smoke'
    )
  })
})
