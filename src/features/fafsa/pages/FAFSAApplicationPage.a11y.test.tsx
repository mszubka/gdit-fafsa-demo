import pageHtml from '../../../../index.html?raw'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  expectNoAxeViolations,
  fillValidDependentSingle,
  renderApplication,
} from '@/tests/helpers.tsx'

describe('FAFSA application accessibility', () => {
  it('matches the document language and title shipped in index.html', () => {
    expect(pageHtml).toContain('<html lang="en">')
    expect(pageHtml).toContain('<title>FAFSA Demonstration</title>')
  })

  it('has no WCAG A/AA violations on the empty form', async () => {
    renderApplication()
    await expectNoAxeViolations()
  })

  it('has no WCAG A/AA violations when spouse and parent questions are shown', async () => {
    const { user } = renderApplication()
    await user.click(screen.getByRole('radio', { name: 'Married' }))
    await user.click(screen.getByRole('radio', { name: 'Dependent' }))
    expect(screen.getByRole('textbox', { name: /spouse's first name/i })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /^parent income/i })).toBeInTheDocument()
    await expectNoAxeViolations()
  })

  it('has no WCAG A/AA violations when the error summary is shown', async () => {
    const { user } = renderApplication()
    await user.click(screen.getByRole('button', { name: 'Submit Application' }))
    expect(screen.getByRole('heading', { name: /need your attention/i })).toBeInTheDocument()
    await expectNoAxeViolations()
  })

  it('has no WCAG A/AA violations on the success view', async () => {
    const { user } = renderApplication()
    await fillValidDependentSingle(user)
    await user.click(screen.getByRole('button', { name: 'Submit Application' }))
    expect(
      screen.getByRole('heading', { name: 'Application validated successfully.' }),
    ).toBeInTheDocument()
    await expectNoAxeViolations()
  })
})
