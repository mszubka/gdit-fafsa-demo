import { fireEvent, render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import axe from 'axe-core'
import { expect } from 'vitest'
import { FAFSAApplicationPage } from '@/features/fafsa/pages/FAFSAApplicationPage.tsx'

/**
 * jsdom does not apply the built stylesheet or compute layout, so axe cannot
 * judge contrast, reflow, or focus appearance here. Those checks are manual.
 * The test document uses the same language and title as index.html.
 */
const axeOptions: axe.RunOptions = {
  runOnly: {
    type: 'tag',
    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  },
}

export function renderApplication() {
  document.documentElement.lang = 'en'
  document.title = 'FAFSA Demonstration'
  const user = userEvent.setup()
  const view = render(<FAFSAApplicationPage />)
  return { user, ...view }
}

export async function fillValidDependentSingle(user: UserEvent) {
  await user.type(screen.getByRole('textbox', { name: /^first name/i }), 'Jane')
  await user.type(screen.getByRole('textbox', { name: /^last name/i }), 'Smith')
  const ssn = screen.getByRole('textbox', { name: /^social security number/i })
  await user.type(ssn, '123456789')
  await user.tab()
  fireEvent.change(screen.getByLabelText(/date of birth/i), {
    target: { value: '2003-05-15' },
  })
  await user.click(screen.getByRole('radio', { name: 'Dependent' }))
  await user.click(screen.getByRole('radio', { name: 'Single' }))
  await user.type(screen.getByRole('spinbutton', { name: /number in household/i }), '4')
  await user.type(screen.getByRole('spinbutton', { name: /number in college/i }), '1')
  const studentIncome = screen.getByRole('textbox', { name: /^student income/i })
  await user.type(studentIncome, '5000')
  await user.tab()
  const parentIncome = screen.getByRole('textbox', { name: /^parent income/i })
  await user.type(parentIncome, '65000')
  await user.tab()
  await user.selectOptions(
    screen.getByRole('combobox', { name: /state of legal residence/i }),
    'CA',
  )
}

export async function expectNoAxeViolations(container: HTMLElement = document.body) {
  const results = await axe.run(container, axeOptions)
  const violations = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }))
  expect(violations).toEqual([])
  // jsdom cannot measure pixels, so axe leaves color-contrast unfinished.
  const incomplete = [...new Set(results.incomplete.map((result) => result.id))]
  expect(incomplete).toEqual(['color-contrast'])
}
