import { describe, expect, it } from 'vitest'
import { US_STATES } from '@/constants/states.ts'
import { emptyFafsaFormValues } from '@/features/fafsa/fafsa.defaults.ts'
import {
  createFafsaSchema,
  fafsaMessages,
  type FafsaApplication,
  type FafsaFormValues,
} from '@/features/fafsa/fafsa.schema.ts'
import { currentDateTime, parseCalendarDate } from '@/utils/datetime.ts'
import {
  assessmentReferenceDate,
  boundaryDates,
  invalidApplication,
  toRawFormValues,
  validDependentSingle,
} from '@/tests/fixtures/applications.ts'

const dependentSingle = toRawFormValues(validDependentSingle)

function schemaFor(reference = assessmentReferenceDate) {
  const asOf = parseCalendarDate(reference)
  if (!asOf) throw new Error(`Invalid reference date ${reference}`)
  return createFafsaSchema(asOf)
}

function parse(values: FafsaFormValues, reference = assessmentReferenceDate) {
  return schemaFor(reference).safeParse(values)
}

function issuesFor(values: FafsaFormValues, reference = assessmentReferenceDate) {
  const result = parse(values, reference)
  const issues = new Map<string, string>()
  if (!result.success) {
    for (const issue of result.error.issues) {
      issues.set(issue.path.join('.'), issue.message)
    }
  }
  return { result, issues }
}

function withValues(
  overrides: {
    studentInfo?: Partial<FafsaFormValues['studentInfo']>
    dependencyStatus?: string
    maritalStatus?: string
    spouse?: NonNullable<FafsaFormValues['spouse']>
    household?: Partial<FafsaFormValues['household']>
    income?: Partial<FafsaFormValues['income']>
    stateOfResidence?: string
  } = {},
): FafsaFormValues {
  return {
    ...dependentSingle,
    ...overrides,
    studentInfo: { ...dependentSingle.studentInfo, ...overrides.studentInfo },
    household: { ...dependentSingle.household, ...overrides.household },
    income: { ...dependentSingle.income, ...overrides.income },
  }
}

describe('FAFSA schema', () => {
  it('normalizes a dependent single application', () => {
    const result = parse(dependentSingle)
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data).toEqual(validDependentSingle)
  })

  it('normalizes an independent married application and drops inactive parent income', () => {
    const result = parse(
      withValues({
        dependencyStatus: 'independent',
        maritalStatus: 'married',
        spouse: { firstName: '  Alex  ', lastName: "O'Brien-José", ssn: '001-23-4567' },
        income: { studentIncome: '$5,000.25', parentIncome: '-1000' },
      }),
    )
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data).toEqual({
      studentInfo: validDependentSingle.studentInfo,
      dependencyStatus: 'independent',
      maritalStatus: 'married',
      spouse: { firstName: 'Alex', lastName: "O'Brien-José", ssn: '001-23-4567' },
      household: validDependentSingle.household,
      income: { studentIncome: 5000.25 },
      stateOfResidence: 'CA',
    } satisfies FafsaApplication)
  })

  it('trims names and uppercases the state code', () => {
    const result = parse(
      withValues({
        studentInfo: { firstName: '  Mary Jane  ', lastName: '  Nuñez  ' },
        stateOfResidence: ' dc ',
      }),
    )
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.studentInfo.firstName).toBe('Mary Jane')
    expect(result.data.studentInfo.lastName).toBe('Nuñez')
    expect(result.data.stateOfResidence).toBe('DC')
  })

  it('accepts unicode, spaces, apostrophes, and hyphens in names', () => {
    const result = parse(
      withValues({
        studentInfo: { firstName: 'Anne-Marie', lastName: "D'Angelo" },
      }),
    )
    expect(result.success).toBe(true)
  })

  it('omits a stale spouse when the student is single', () => {
    const result = parse(
      withValues({
        maritalStatus: 'single',
        spouse: { firstName: '', lastName: '', ssn: 'invalid' },
      }),
    )
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.spouse).toBeUndefined()
  })

  it.each([
    ['first name', { studentInfo: { firstName: '   ' } }, 'studentInfo.firstName', fafsaMessages.firstName],
    ['last name', { studentInfo: { lastName: '' } }, 'studentInfo.lastName', fafsaMessages.lastName],
  ] as const)('requires a %s', (_label, overrides, path, message) => {
    const { result, issues } = issuesFor(withValues(overrides))
    expect(result.success).toBe(false)
    expect(issues.get(path)).toBe(message)
  })

  it.each([
    '123-45-678',
    '123-44-12332',
    '123-45-678a',
    '123456789',
    '',
  ])('rejects student SSN %j', (ssn) => {
    const { issues } = issuesFor(withValues({ studentInfo: { ssn } }))
    expect(issues.get('studentInfo.ssn')).toBe(fafsaMessages.ssn)
  })

  it('accepts a student SSN with leading zeros', () => {
    const result = parse(withValues({ studentInfo: { ssn: '001-23-4567' } }))
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.studentInfo.ssn).toBe('001-23-4567')
  })

  it('requires a date of birth', () => {
    const { issues } = issuesFor(withValues({ studentInfo: { dateOfBirth: '   ' } }))
    expect(issues.get('studentInfo.dateOfBirth')).toBe(fafsaMessages.dateOfBirthMissing)
  })

  it.each([boundaryDates.impossible, '2015-02-31', '2015/01/01', boundaryDates.future])(
    'rejects invalid or future date %s',
    (dateOfBirth) => {
      const { issues } = issuesFor(withValues({ studentInfo: { dateOfBirth } }))
      expect(issues.get('studentInfo.dateOfBirth')).toBe(fafsaMessages.dateOfBirthInvalid)
    },
  )

  it('accepts a student who turns 14 on the reference date', () => {
    const result = parse(
      withValues({ studentInfo: { dateOfBirth: boundaryDates.exactly14 } }),
    )
    expect(result.success).toBe(true)
  })

  it('rejects a student who turns 14 the next day', () => {
    const { issues } = issuesFor(
      withValues({ studentInfo: { dateOfBirth: boundaryDates.oneDayYounger } }),
    )
    expect(issues.get('studentInfo.dateOfBirth')).toBe(fafsaMessages.dateOfBirthUnderage)
  })

  it('observes a February 29 birthday on March 1', () => {
    const values = withValues({ studentInfo: { dateOfBirth: boundaryDates.leapDay } })
    const before = issuesFor(values, '2026-02-28')
    const onAnniversary = parse(values, '2026-03-01')
    expect(before.issues.get('studentInfo.dateOfBirth')).toBe(fafsaMessages.dateOfBirthUnderage)
    expect(onAnniversary.success).toBe(true)
  })

  it.each(['', 'unknown'])('rejects dependency status %j', (dependencyStatus) => {
    const { issues } = issuesFor(withValues({ dependencyStatus }))
    expect(issues.get('dependencyStatus')).toBe(fafsaMessages.dependencyStatus)
  })

  it.each(['', 'divorced'])('rejects marital status %j', (maritalStatus) => {
    const { issues } = issuesFor(withValues({ maritalStatus }))
    expect(issues.get('maritalStatus')).toBe(fafsaMessages.maritalStatus)
  })

  it('requires every spouse field when married', () => {
    const { issues } = issuesFor(withValues({ maritalStatus: 'married' }))
    expect(issues.get('spouse.firstName')).toBe(fafsaMessages.spouseFirstName)
    expect(issues.get('spouse.lastName')).toBe(fafsaMessages.spouseLastName)
    expect(issues.get('spouse.ssn')).toBe(fafsaMessages.spouseSsn)
  })

  it.each([
    [{ firstName: '   ', lastName: 'Rivera', ssn: '123-45-6789' }, 'spouse.firstName', fafsaMessages.spouseFirstName],
    [{ firstName: 'Alex', lastName: '', ssn: '123-45-6789' }, 'spouse.lastName', fafsaMessages.spouseLastName],
    [{ firstName: 'Alex', lastName: 'Rivera', ssn: '123456789' }, 'spouse.ssn', fafsaMessages.spouseSsn],
  ] as const)('rejects an incomplete spouse %j', (spouse, path, message) => {
    const { issues } = issuesFor(withValues({ maritalStatus: 'married', spouse }))
    expect(issues.get(path)).toBe(message)
  })

  it.each(['', '0', '-1', '1.5', '2.0', 'abc', '9007199254740993'])(
    'rejects household count %j',
    (numberInHousehold) => {
      const { issues } = issuesFor(withValues({ household: { numberInHousehold } }))
      expect(issues.get('household.numberInHousehold')).toBe(fafsaMessages.wholeNumber)
    },
  )

  it.each(['', '0', '-3', '1.5'])('rejects college count %j', (numberInCollege) => {
    const { issues } = issuesFor(withValues({ household: { numberInCollege } }))
    expect(issues.get('household.numberInCollege')).toBe(fafsaMessages.wholeNumber)
  })

  it('rejects a college count above the household count and accepts an equal count', () => {
    const tooMany = issuesFor(
      withValues({ household: { numberInHousehold: '2', numberInCollege: '5' } }),
    )
    expect(tooMany.issues.get('household.numberInCollege')).toBe(
      fafsaMessages.collegeExceedsHousehold,
    )
    expect(tooMany.issues.has('household.numberInHousehold')).toBe(false)

    const equal = parse(withValues({ household: { numberInHousehold: '2', numberInCollege: '2' } }))
    expect(equal.success).toBe(true)
    if (!equal.success) return
    expect(equal.data.household).toEqual({ numberInHousehold: 2, numberInCollege: 2 })
  })

  it('reports both household fields when each count is invalid', () => {
    const { issues } = issuesFor(
      withValues({ household: { numberInHousehold: '0', numberInCollege: '1.5' } }),
    )
    expect(issues.get('household.numberInHousehold')).toBe(fafsaMessages.wholeNumber)
    expect(issues.get('household.numberInCollege')).toBe(fafsaMessages.wholeNumber)
  })

  it.each([
    ['', fafsaMessages.studentIncomeMissing],
    ['   ', fafsaMessages.studentIncomeMissing],
    ['-1000', fafsaMessages.incomeNegative],
    ['5000abc', fafsaMessages.incomeInvalid],
    ['5,00', fafsaMessages.incomeInvalid],
  ])('rejects student income %j', (studentIncome, message) => {
    const { issues } = issuesFor(withValues({ income: { studentIncome } }))
    expect(issues.get('income.studentIncome')).toBe(message)
  })

  it('accepts zero student income and normalizes grouped currency', () => {
    const zero = parse(withValues({ income: { studentIncome: '0' } }))
    expect(zero.success).toBe(true)
    if (!zero.success) return
    expect(zero.data.income.studentIncome).toBe(0)

    const grouped = parse(withValues({ income: { studentIncome: '5,000.25' } }))
    expect(grouped.success).toBe(true)
    if (!grouped.success) return
    expect(grouped.data.income.studentIncome).toBe(5000.25)
  })

  it('requires parent income when dependent, including zero as valid', () => {
    const missing = issuesFor(withValues({ income: { parentIncome: '' } }))
    expect(missing.issues.get('income.parentIncome')).toBe(fafsaMessages.parentIncomeMissing)

    const omitted = issuesFor({
      ...dependentSingle,
      income: { studentIncome: dependentSingle.income.studentIncome },
    })
    expect(omitted.issues.get('income.parentIncome')).toBe(fafsaMessages.parentIncomeMissing)

    const zero = parse(withValues({ income: { parentIncome: '$0.00' } }))
    expect(zero.success).toBe(true)
    if (!zero.success) return
    expect(zero.data.income.parentIncome).toBe(0)
  })

  it.each([
    ['-1', fafsaMessages.incomeNegative],
    ['12.345', fafsaMessages.incomeInvalid],
  ])('rejects dependent parent income %j', (parentIncome, message) => {
    const { issues } = issuesFor(withValues({ income: { parentIncome } }))
    expect(issues.get('income.parentIncome')).toBe(message)
  })

  it('omits parent income when the student is independent', () => {
    const result = parse(
      withValues({
        dependencyStatus: 'independent',
        income: { parentIncome: '65000' },
      }),
    )
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.income.parentIncome).toBeUndefined()
  })

  it.each(['', 'XX', 'California'])('rejects state %j', (stateOfResidence) => {
    const { issues } = issuesFor(withValues({ stateOfResidence }))
    expect(issues.get('stateOfResidence')).toBe(fafsaMessages.state)
  })

  it('lists the 50 states and the District of Columbia in name order', () => {
    const names = US_STATES.map((state) => state.name)
    expect(US_STATES).toHaveLength(51)
    expect(names).toContain('District of Columbia')
    expect([...names].sort((left, right) => left.localeCompare(right, 'en'))).toEqual([...names])
  })

  it('returns every applicable issue from the invalid assessment fixture', () => {
    const { result, issues } = issuesFor(toRawFormValues(invalidApplication))
    expect(result.success).toBe(false)
    expect(issues).toEqual(
      new Map([
        ['studentInfo.ssn', fafsaMessages.ssn],
        ['studentInfo.dateOfBirth', fafsaMessages.dateOfBirthUnderage],
        ['spouse.firstName', fafsaMessages.spouseFirstName],
        ['spouse.lastName', fafsaMessages.spouseLastName],
        ['spouse.ssn', fafsaMessages.spouseSsn],
        ['household.numberInCollege', fafsaMessages.collegeExceedsHousehold],
        ['income.studentIncome', fafsaMessages.incomeNegative],
        ['income.parentIncome', fafsaMessages.parentIncomeMissing],
        ['stateOfResidence', fafsaMessages.state],
      ]),
    )
  })

  it('keeps collecting errors when an unselected radio is null', () => {
    const { issues } = issuesFor({
      ...emptyFafsaFormValues,
      dependencyStatus: null,
      maritalStatus: null,
    })
    expect(issues.get('dependencyStatus')).toBe(fafsaMessages.dependencyStatus)
    expect(issues.get('maritalStatus')).toBe(fafsaMessages.maritalStatus)
    expect(issues.get('studentInfo.firstName')).toBe(fafsaMessages.firstName)
    expect(issues.has('spouse.firstName')).toBe(false)
    expect(issues.has('income.parentIncome')).toBe(false)
  })

  it('reports every empty required field without inventing inactive-section errors', () => {
    const { issues } = issuesFor(emptyFafsaFormValues)
    expect([...issues.keys()].sort()).toEqual(
      [
        'dependencyStatus',
        'household.numberInCollege',
        'household.numberInHousehold',
        'income.studentIncome',
        'maritalStatus',
        'stateOfResidence',
        'studentInfo.dateOfBirth',
        'studentInfo.firstName',
        'studentInfo.lastName',
        'studentInfo.ssn',
      ].sort(),
    )
  })

  it('uses the current local date when no reference date is provided', () => {
    const today = currentDateTime()
    const adult = `${today.year - 30}-01-15`
    const child = `${today.year - 10}-01-15`
    const schema = createFafsaSchema()
    expect(schema.safeParse(withValues({ studentInfo: { dateOfBirth: adult } })).success).toBe(true)
    const childResult = schema.safeParse(withValues({ studentInfo: { dateOfBirth: child } }))
    expect(childResult.success).toBe(false)
    if (childResult.success) return
    expect(childResult.error.issues.map((issue) => issue.path.join('.'))).toContain(
      'studentInfo.dateOfBirth',
    )
  })
})
