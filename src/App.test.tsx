import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

describe('App', () => {
  it('shows the demonstration notice', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'FAFSA demonstration' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/please use fictional information only/i),
    ).toBeInTheDocument()
  })
})
