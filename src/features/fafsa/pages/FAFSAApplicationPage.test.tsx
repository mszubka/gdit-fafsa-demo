import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { fillValidDependentSingle, renderApplication } from '@/tests/helpers.tsx'
import { fafsaMessages } from '../fafsa.schema.ts'

const LOGO_ALT = 'FAFSA — Free Application for Federal Student Aid'

function setup() {
  return renderApplication().user
}

function field(name: RegExp) {
  return screen.getByRole('textbox', { name })
}

describe('FAFSA application page', () => {
  it('renders an empty form with accessible names, required fields, and no errors', async () => {
    const user = setup()

    expect(screen.getByRole('heading', { level: 1, name: 'FAFSA demonstration' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(
      screen.getByText(
        'This is a demonstration application. Please use fictional information only. Your information is not submitted or stored.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Student aid demonstration')).toBeInTheDocument()
    expect(
      screen.getByText('This demonstration does not submit or store your information.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: LOGO_ALT })).toHaveAttribute('width', '2014')
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#main')
    expect(document.querySelector('form')).toHaveAttribute('novalidate')
    expect(screen.getByRole('button', { name: 'Submit Application' })).toBeEnabled()
    expect(document.querySelector('[aria-live="polite"]')).toBeInTheDocument()
    expect(document.querySelector('[role="alert"]')).not.toBeInTheDocument()

    const headings = screen.getAllByRole('heading').map((heading) => heading.textContent)
    expect(headings).toEqual([
      'FAFSA demonstration',
      'Student information',
      'Status information',
      'Household information',
      'Financial information',
      'Residence',
    ])

    const firstName = field(/^first name/i)
    expect(firstName).toHaveValue('')
    expect(firstName).toBeRequired()
    expect(firstName).toHaveAttribute('autocomplete', 'given-name')
    expect(firstName).not.toHaveAttribute('aria-invalid')
    expect(firstName).not.toHaveAttribute('aria-describedby')

    expect(field(/^last name/i)).toHaveAttribute('autocomplete', 'family-name')
    const ssn = field(/^social security number/i)
    expect(ssn).toHaveAttribute('inputmode', 'numeric')
    expect(ssn).toHaveAttribute('autocomplete', 'off')
    expect(ssn).toHaveAttribute('aria-describedby', 'student-ssn-help')
    expect(screen.getByLabelText(/date of birth/i)).toHaveAttribute('autocomplete', 'bday')

    expect(screen.getByRole('radio', { name: 'Dependent' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Independent' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Single' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Married' })).not.toBeChecked()
    expect(screen.queryByRole('textbox', { name: /spouse's first name/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: /^parent income/i })).not.toBeInTheDocument()

    const state = screen.getByRole('combobox', { name: /state of legal residence/i })
    expect(state).toHaveValue('')
    expect(state).toHaveAttribute('autocomplete', 'address-level1')
    const optionNames = within(state).getAllByRole('option').map((option) => option.textContent)
    expect(optionNames[0]).toBe('Select a state')
    expect(optionNames[1]).toBe('Alabama')
    expect(optionNames.at(-1)).toBe('Wyoming')
    expect(optionNames).toContain('District of Columbia')

    expect(screen.queryByText(fafsaMessages.firstName)).not.toBeInTheDocument()
    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveFocus()
    expect(document.querySelector('[tabindex]:not([tabindex="-1"])')).not.toBeInTheDocument()
  })

  it('moves through controls with tab, shift+tab, radio arrows, and Enter', async () => {
    const user = setup()

    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveFocus()
    await user.tab()
    expect(field(/^first name/i)).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveFocus()

    await user.tab()
    await user.tab()
    expect(field(/^last name/i)).toHaveFocus()
    await user.tab()
    expect(field(/^social security number/i)).toHaveFocus()
    await user.tab()
    expect(screen.getByLabelText(/date of birth/i)).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('radio', { name: 'Dependent' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Independent' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'Independent' })).toBeChecked()

    await user.tab()
    expect(screen.getByRole('radio', { name: 'Single' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    const married = screen.getByRole('radio', { name: 'Married' })
    expect(married).toHaveFocus()
    expect(married).toBeChecked()
    expect(field(/spouse's first name/i)).not.toHaveFocus()

    await user.tab()
    expect(field(/spouse's first name/i)).toHaveFocus()
    await user.tab({ shift: true })
    expect(married).toHaveFocus()

    const submit = screen.getByRole('button', { name: 'Submit Application' })
    for (let step = 0; step < 12 && document.activeElement !== submit; step += 1) {
      await user.tab()
    }
    expect(submit).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { name: /need your attention/i })).toHaveFocus()
  })

  it('shows a blur error, clears it on correction, and formats SSN and currency only on blur', async () => {
    const user = setup()
    const firstName = field(/^first name/i)

    await user.click(firstName)
    await user.tab()
    expect(screen.getByText(fafsaMessages.firstName)).toBeInTheDocument()
    expect(firstName).toHaveAttribute('aria-invalid', 'true')
    expect(firstName).toHaveAttribute('aria-describedby', 'student-first-name-error')
    expect(screen.queryByText(fafsaMessages.lastName)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /need your attention/i })).not.toBeInTheDocument()

    await user.type(firstName, "Renée O'Neil-Smith")
    expect(screen.queryByText(fafsaMessages.firstName)).not.toBeInTheDocument()
    expect(firstName).not.toHaveAttribute('aria-invalid')

    const ssn = field(/^social security number/i)
    await user.type(ssn, '123456789')
    expect(ssn).toHaveValue('123456789')
    await user.tab()
    expect(ssn).toHaveValue('123-45-6789')
    expect(screen.queryByText(fafsaMessages.ssn)).not.toBeInTheDocument()
    expect(screen.getByText('Use a fictional number. Format: XXX-XX-XXXX.')).toBeInTheDocument()

    await user.clear(ssn)
    await user.paste('1234412332')
    expect(ssn).toHaveValue('1234412332')
    await user.tab()
    expect(ssn).toHaveValue('123-44-12332')
    expect(screen.getByText(fafsaMessages.ssn)).toBeInTheDocument()
    expect(ssn).toHaveAttribute('aria-describedby', 'student-ssn-help student-ssn-error')

    await user.clear(ssn)
    await user.paste('123-45-678a')
    await user.tab()
    expect(ssn).toHaveValue('123-45-678a')

    const income = field(/^student income/i)
    await user.type(income, '5000.25')
    expect(income).toHaveValue('5000.25')
    await user.tab()
    expect(income).toHaveValue('$5,000.25')
    expect(screen.queryByText(fafsaMessages.studentIncomeMissing)).not.toBeInTheDocument()

    await user.clear(income)
    await user.type(income, '0')
    await user.tab()
    expect(income).toHaveValue('$0.00')

    await user.clear(income)
    await user.type(income, '-12')
    await user.tab()
    expect(income).toHaveValue('-12')
    expect(screen.getByText(fafsaMessages.incomeNegative)).toBeInTheDocument()

    await user.clear(income)
    await user.paste('5000abc')
    await user.tab()
    expect(income).toHaveValue('5000abc')
    expect(screen.getByText(fafsaMessages.incomeInvalid)).toBeInTheDocument()
  })

  it('reveals spouse fields when married and parent income when dependent, then clears them', async () => {
    const user = setup()

    await user.click(screen.getByRole('radio', { name: 'Married' }))
    const spouseFirst = field(/spouse's first name/i)
    const spouseSsn = field(/spouse social security number/i)
    expect(spouseFirst).toHaveValue('')
    expect(spouseFirst).not.toHaveFocus()
    expect(screen.queryByText(fafsaMessages.spouseFirstName)).not.toBeInTheDocument()
    expect(screen.getByText('Spouse information is now shown.')).toBeInTheDocument()

    await user.type(spouseFirst, 'Alex')
    await user.click(spouseFirst)
    await user.tab()
    await user.type(spouseSsn, '111223333')
    expect(spouseSsn).toHaveValue('111223333')
    await user.tab()
    expect(spouseSsn).toHaveValue('111-22-3333')

    await user.clear(spouseFirst)
    await user.tab()
    expect(screen.getByText(fafsaMessages.spouseFirstName)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Single' }))
    expect(screen.queryByRole('textbox', { name: /spouse's first name/i })).not.toBeInTheDocument()
    expect(screen.queryByText(fafsaMessages.spouseFirstName)).not.toBeInTheDocument()
    expect(screen.queryByText('Spouse information is now shown.')).not.toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Married' }))
    expect(field(/spouse's first name/i)).toHaveValue('')
    expect(field(/spouse social security number/i)).toHaveValue('')
    expect(screen.queryByText(fafsaMessages.spouseFirstName)).not.toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Dependent' }))
    const parentIncome = field(/^parent income/i)
    expect(parentIncome).toHaveValue('')
    expect(parentIncome).not.toHaveFocus()
    expect(screen.getByText(/Parent income is now required\./)).toBeInTheDocument()
    expect(screen.queryByText(fafsaMessages.parentIncomeMissing)).not.toBeInTheDocument()

    await user.type(parentIncome, '1000')
    await user.tab()
    expect(parentIncome).toHaveValue('$1,000.00')
    await user.click(parentIncome)
    await user.clear(parentIncome)
    await user.tab()
    expect(screen.getByText(fafsaMessages.parentIncomeMissing)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Independent' }))
    expect(screen.queryByRole('textbox', { name: /^parent income/i })).not.toBeInTheDocument()
    expect(screen.queryByText(fafsaMessages.parentIncomeMissing)).not.toBeInTheDocument()
    expect(screen.queryByText(/Parent income is now required\./)).not.toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Dependent' }))
    expect(field(/^parent income/i)).toHaveValue('')
    expect(screen.getByText('Spouse information is now shown. Parent income is now required.')).toBeInTheDocument()
  })

  it('updates the college error when household count drops below it', async () => {
    const user = setup()
    const household = screen.getByRole('spinbutton', { name: /number in household/i })
    const college = screen.getByRole('spinbutton', { name: /number in college/i })

    await user.type(household, '4')
    await user.type(college, '2')
    await user.tab()
    expect(screen.queryByText(fafsaMessages.collegeExceedsHousehold)).not.toBeInTheDocument()

    await user.clear(household)
    await user.type(household, '1')
    expect(screen.getByText(fafsaMessages.collegeExceedsHousehold)).toBeInTheDocument()
    expect(college).not.toHaveFocus()
    expect(college).toHaveAttribute('aria-invalid', 'true')
  })

  it('blocks an invalid submission, focuses the summary, and keeps the summary in sync', async () => {
    const user = setup()

    await user.click(screen.getByRole('button', { name: 'Submit Application' }))
    const summary = screen.getByRole('heading', {
      level: 2,
      name: 'There are 10 fields that need your attention',
    })
    expect(summary).toHaveFocus()
    expect(
      screen.queryByRole('heading', { name: 'Application validated successfully.' }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit Application' })).toBeEnabled()

    const summaryList = summary.closest('div')
    expect(summaryList).not.toBeNull()
    const links = within(summaryList as HTMLElement).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      `First name: ${fafsaMessages.firstName}`,
      `Last name: ${fafsaMessages.lastName}`,
      `Social Security number: ${fafsaMessages.ssn}`,
      `Date of birth: ${fafsaMessages.dateOfBirthMissing}`,
      `Dependency status: ${fafsaMessages.dependencyStatus}`,
      `Marital status: ${fafsaMessages.maritalStatus}`,
      `Number in household: ${fafsaMessages.wholeNumber}`,
      `Number in college: ${fafsaMessages.wholeNumber}`,
      `Student income: ${fafsaMessages.studentIncomeMissing}`,
      `State of legal residence: ${fafsaMessages.state}`,
    ])

    await user.click(screen.getByRole('link', { name: `First name: ${fafsaMessages.firstName}` }))
    const firstName = field(/^first name/i)
    expect(firstName).toHaveFocus()
    expect(firstName).toHaveValue('')

    await user.type(firstName, 'Jane')
    expect(
      screen.getByRole('heading', { name: 'There are 9 fields that need your attention' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /first name:/i })).not.toBeInTheDocument()
    expect(firstName).toHaveFocus()

    await user.click(
      screen.getByRole('link', { name: `Dependency status: ${fafsaMessages.dependencyStatus}` }),
    )
    expect(screen.getByRole('radio', { name: 'Dependent' })).toHaveFocus()

    await user.click(screen.getByRole('radio', { name: 'Married' }))
    expect(field(/spouse's first name/i)).toHaveValue('')
    expect(screen.queryByRole('link', { name: /spouse's first name:/i })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Submit Application' }))
    expect(screen.getByRole('link', { name: `Spouse's first name: ${fafsaMessages.spouseFirstName}` })).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: `Spouse Social Security number: ${fafsaMessages.spouseSsn}` }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Single' }))
    expect(screen.queryByRole('link', { name: /spouse's first name:/i })).not.toBeInTheDocument()
    expect(screen.queryByText(fafsaMessages.spouseFirstName)).not.toBeInTheDocument()
  })

  it('confirms a valid application without showing sensitive values and can start over', async () => {
    const user = setup()
    await fillValidDependentSingle(user)

    await user.clear(field(/^last name/i))
    await user.click(screen.getByRole('button', { name: 'Submit Application' }))
    expect(
      screen.getByRole('heading', { name: 'There is 1 field that needs your attention' }),
    ).toHaveFocus()
    expect(screen.getByRole('link', { name: `Last name: ${fafsaMessages.lastName}` })).toBeInTheDocument()
    expect(field(/^first name/i)).toHaveValue('Jane')
    expect(field(/^social security number/i)).toHaveValue('123-45-6789')

    await user.type(field(/^last name/i), 'Smith')
    expect(screen.queryByRole('heading', { name: /need your attention/i })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Submit Application' }))
    const success = screen.getByRole('heading', {
      level: 1,
      name: 'Application validated successfully.',
    })
    expect(success).toHaveFocus()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(
      screen.getByText(/has not been submitted to any government agency/i),
    ).toBeInTheDocument()
    expect(screen.queryByText('123-45-6789')).not.toBeInTheDocument()
    expect(screen.queryByText('$5,000.00')).not.toBeInTheDocument()
    expect(screen.queryByText('$65,000.00')).not.toBeInTheDocument()
    expect(screen.queryByDisplayValue('Jane')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Submit Application' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Start New Application' }))
    const pageHeading = screen.getByRole('heading', { level: 1, name: 'FAFSA demonstration' })
    expect(pageHeading).toHaveFocus()
    expect(field(/^first name/i)).toHaveValue('')
    expect(field(/^social security number/i)).toHaveValue('')
    expect(field(/^student income/i)).toHaveValue('')
    expect(screen.queryByRole('textbox', { name: /^parent income/i })).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Dependent' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Single' })).not.toBeChecked()
    expect(screen.getByRole('combobox', { name: /state of legal residence/i })).toHaveValue('')
    expect(screen.queryByText(fafsaMessages.firstName)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /need your attention/i })).not.toBeInTheDocument()
  })
})
