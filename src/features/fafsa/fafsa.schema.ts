import { z } from 'zod'
import { normalizeStateCode } from '@/constants/states.ts'
import { parseCurrency } from '@/utils/currency.ts'
import {
  ageInYears,
  isAfterCalendarDate,
  parseCalendarDate,
  currentDateTime,
  type CalendarDate,
} from '@/utils/datetime.ts'
import { isFormattedSsn } from '@/utils/ssn.ts'

export const fafsaMessages = {
  firstName: 'Enter your first name.',
  lastName: 'Enter your last name.',
  ssn: 'Enter a Social Security number in the format XXX-XX-XXXX.',
  dateOfBirthMissing: 'Enter your date of birth.',
  dateOfBirthInvalid: 'Enter a valid date of birth.',
  dateOfBirthUnderage: 'You must be at least 14 years old. Check your date of birth.',
  dependencyStatus: 'Select your dependency status.',
  maritalStatus: 'Select your marital status.',
  spouseFirstName: "Enter your spouse's first name.",
  spouseLastName: "Enter your spouse's last name.",
  spouseSsn: "Enter your spouse's Social Security number in the format XXX-XX-XXXX.",
  wholeNumber: 'Enter a whole number of at least 1.',
  collegeExceedsHousehold:
    'The number in college cannot exceed the number in your household.',
  studentIncomeMissing: 'Enter your income. Enter $0 if you have no income.',
  parentIncomeMissing: "Enter your parent's income. Enter $0 if they have no income.",
  incomeNegative: 'Income cannot be less than $0.',
  incomeInvalid: 'Enter a valid dollar amount.',
  state: 'Select your state of legal residence.',
} as const

/** React Hook Form stores an unselected radio group as null. Keep that from aborting the other checks. */
const text = z
  .string()
  .nullish()
  .transform((value) => value ?? '')

const fafsaFormSchema = z.object({
  studentInfo: z.object({
    firstName: text,
    lastName: text,
    ssn: text,
    dateOfBirth: text,
  }),
  dependencyStatus: text,
  maritalStatus: text,
  spouse: z
    .object({
      firstName: text,
      lastName: text,
      ssn: text,
    })
    .nullish(),
  household: z.object({
    numberInHousehold: text,
    numberInCollege: text,
  }),
  income: z.object({
    studentIncome: text,
    parentIncome: text.optional(),
  }),
  stateOfResidence: text,
})

type FafsaRaw = z.infer<typeof fafsaFormSchema>

interface FieldIssue {
  path: string[]
  message: string
}

const MINIMUM_AGE = 14

export function createFafsaSchema(referenceDate?: CalendarDate) {
  const asOf: CalendarDate = referenceDate ?? currentDateTime()

  return fafsaFormSchema.transform((value, ctx) => {
    const result = evaluateFafsa(value, asOf)
    if (!result.ok) {
      for (const issue of result.issues) {
        ctx.addIssue({
          code: 'custom',
          message: issue.message,
          path: issue.path,
        })
      }
      return z.NEVER
    }
    return result.data
  })
}

export type FafsaFormValues = z.input<ReturnType<typeof createFafsaSchema>>
export type FafsaApplication = z.output<ReturnType<typeof createFafsaSchema>>

function evaluateFafsa(value: FafsaRaw, asOf: CalendarDate) {
  const issues: FieldIssue[] = []

  const firstName = value.studentInfo.firstName.trim()
  if (firstName === '') {
    issues.push({ path: ['studentInfo', 'firstName'], message: fafsaMessages.firstName })
  }

  const lastName = value.studentInfo.lastName.trim()
  if (lastName === '') {
    issues.push({ path: ['studentInfo', 'lastName'], message: fafsaMessages.lastName })
  }

  if (!isFormattedSsn(value.studentInfo.ssn)) {
    issues.push({ path: ['studentInfo', 'ssn'], message: fafsaMessages.ssn })
  }

  let dateOfBirth = ''
  const dobText = value.studentInfo.dateOfBirth.trim()
  if (dobText === '') {
    issues.push({
      path: ['studentInfo', 'dateOfBirth'],
      message: fafsaMessages.dateOfBirthMissing,
    })
  } else {
    const parsedDob = parseCalendarDate(dobText)
    if (parsedDob === null || isAfterCalendarDate(parsedDob, asOf)) {
      issues.push({
        path: ['studentInfo', 'dateOfBirth'],
        message: fafsaMessages.dateOfBirthInvalid,
      })
    } else if (ageInYears(parsedDob, asOf) < MINIMUM_AGE) {
      issues.push({
        path: ['studentInfo', 'dateOfBirth'],
        message: fafsaMessages.dateOfBirthUnderage,
      })
    } else {
      dateOfBirth = dobText
    }
  }

  const dependent = value.dependencyStatus === 'dependent'
  const independent = value.dependencyStatus === 'independent'
  let dependencyStatus: 'dependent' | 'independent' = 'dependent'
  if (dependent) dependencyStatus = 'dependent'
  else if (independent) dependencyStatus = 'independent'
  else {
    issues.push({ path: ['dependencyStatus'], message: fafsaMessages.dependencyStatus })
  }

  const married = value.maritalStatus === 'married'
  const single = value.maritalStatus === 'single'
  let maritalStatus: 'single' | 'married' = 'single'
  if (married) maritalStatus = 'married'
  else if (single) maritalStatus = 'single'
  else {
    issues.push({ path: ['maritalStatus'], message: fafsaMessages.maritalStatus })
  }

  let spouse:
    | { firstName: string; lastName: string; ssn: string }
    | undefined
  if (married) {
    const spouseFirst = (value.spouse?.firstName ?? '').trim()
    const spouseLast = (value.spouse?.lastName ?? '').trim()
    const spouseSsn = value.spouse?.ssn ?? ''
    if (spouseFirst === '') {
      issues.push({ path: ['spouse', 'firstName'], message: fafsaMessages.spouseFirstName })
    }
    if (spouseLast === '') {
      issues.push({ path: ['spouse', 'lastName'], message: fafsaMessages.spouseLastName })
    }
    if (!isFormattedSsn(spouseSsn)) {
      issues.push({ path: ['spouse', 'ssn'], message: fafsaMessages.spouseSsn })
    }
    if (spouseFirst !== '' && spouseLast !== '' && isFormattedSsn(spouseSsn)) {
      spouse = { firstName: spouseFirst, lastName: spouseLast, ssn: spouseSsn }
    }
  }

  const household = parseWholeNumber(value.household.numberInHousehold)
  const college = parseWholeNumber(value.household.numberInCollege)
  let householdCount = 0
  if (household !== null && household >= 1) householdCount = household
  else {
    issues.push({
      path: ['household', 'numberInHousehold'],
      message: fafsaMessages.wholeNumber,
    })
  }

  let collegeCount = 0
  if (college !== null && college >= 1) collegeCount = college
  else {
    issues.push({
      path: ['household', 'numberInCollege'],
      message: fafsaMessages.wholeNumber,
    })
  }

  if (
    household !== null &&
    household >= 1 &&
    college !== null &&
    college >= 1 &&
    college > household
  ) {
    issues.push({
      path: ['household', 'numberInCollege'],
      message: fafsaMessages.collegeExceedsHousehold,
    })
  }

  const studentIncome = parseCurrency(value.income.studentIncome)
  let studentAmount = 0
  if (studentIncome.status === 'ok') studentAmount = studentIncome.value
  else if (studentIncome.status === 'empty') {
    issues.push({
      path: ['income', 'studentIncome'],
      message: fafsaMessages.studentIncomeMissing,
    })
  } else if (studentIncome.status === 'negative') {
    issues.push({
      path: ['income', 'studentIncome'],
      message: fafsaMessages.incomeNegative,
    })
  } else {
    issues.push({
      path: ['income', 'studentIncome'],
      message: fafsaMessages.incomeInvalid,
    })
  }

  let parentAmount = 0
  let includeParent = false
  if (dependent) {
    const parentIncome = parseCurrency(value.income.parentIncome ?? '')
    if (parentIncome.status === 'ok') {
      parentAmount = parentIncome.value
      includeParent = true
    } else if (parentIncome.status === 'empty') {
      issues.push({
        path: ['income', 'parentIncome'],
        message: fafsaMessages.parentIncomeMissing,
      })
    } else if (parentIncome.status === 'negative') {
      issues.push({
        path: ['income', 'parentIncome'],
        message: fafsaMessages.incomeNegative,
      })
    } else {
      issues.push({
        path: ['income', 'parentIncome'],
        message: fafsaMessages.incomeInvalid,
      })
    }
  }

  const state = normalizeStateCode(value.stateOfResidence)
  let stateCode = ''
  if (state !== null) stateCode = state
  else {
    issues.push({ path: ['stateOfResidence'], message: fafsaMessages.state })
  }

  if (issues.length > 0) return { ok: false as const, issues }

  return {
    ok: true as const,
    data: {
      studentInfo: {
        firstName,
        lastName,
        ssn: value.studentInfo.ssn,
        dateOfBirth,
      },
      dependencyStatus,
      maritalStatus,
      ...(spouse ? { spouse } : {}),
      household: {
        numberInHousehold: householdCount,
        numberInCollege: collegeCount,
      },
      income: {
        studentIncome: studentAmount,
        ...(includeParent ? { parentIncome: parentAmount } : {}),
      },
      stateOfResidence: stateCode,
    },
  }
}

function parseWholeNumber(value: string): number | null {
  const trimmed = value.trim()
  if (!/^(?:0|[1-9]\d*)$/.test(trimmed)) return null
  const parsed = Number(trimmed)
  if (!Number.isSafeInteger(parsed)) return null
  return parsed
}
