import type { FafsaFormValues } from '@/features/fafsa/fafsa.schema.ts'

/** Fixed reference date for age checks against the assessment fixtures. */
export const assessmentReferenceDate = '2026-12-09'

export const boundaryDates = {
  exactly14: '2012-12-09',
  oneDayYounger: '2012-12-10',
  future: '2026-12-10',
  leapDay: '2012-02-29',
  impossible: '2023-02-29',
} as const

export const validDependentSingle = {
  studentInfo: {
    firstName: 'Jane',
    lastName: 'Smith',
    ssn: '123-45-6789',
    dateOfBirth: '2003-05-15',
  },
  dependencyStatus: 'dependent',
  maritalStatus: 'single',
  household: { numberInHousehold: 4, numberInCollege: 1 },
  income: { studentIncome: 5000, parentIncome: 65000 },
  stateOfResidence: 'CA',
} as const

export const invalidApplication = {
  studentInfo: {
    firstName: 'John',
    lastName: 'Doe',
    ssn: 'invalid',
    dateOfBirth: '2015-01-01',
  },
  dependencyStatus: 'dependent',
  maritalStatus: 'married',
  spouse: { firstName: '', lastName: '', ssn: '' },
  household: { numberInHousehold: 2, numberInCollege: 5 },
  income: { studentIncome: -1000, parentIncome: null },
  stateOfResidence: '',
} as const

type AssessmentApplication = {
  studentInfo: {
    firstName: string
    lastName: string
    ssn: string
    dateOfBirth: string
  }
  dependencyStatus: string
  maritalStatus: string
  spouse?: { firstName: string; lastName: string; ssn: string }
  household: { numberInHousehold: number; numberInCollege: number }
  income: { studentIncome: number; parentIncome?: number | null }
  stateOfResidence: string
}

/** Map an assessment example onto the empty-string form representation. */
export function toRawFormValues(application: AssessmentApplication): FafsaFormValues {
  const parentIncome = application.income.parentIncome
  return {
    studentInfo: { ...application.studentInfo },
    dependencyStatus: application.dependencyStatus,
    maritalStatus: application.maritalStatus,
    ...(application.spouse ? { spouse: { ...application.spouse } } : {}),
    household: {
      numberInHousehold: String(application.household.numberInHousehold),
      numberInCollege: String(application.household.numberInCollege),
    },
    income: {
      studentIncome: String(application.income.studentIncome),
      ...(parentIncome === undefined
        ? {}
        : { parentIncome: parentIncome === null ? '' : String(parentIncome) }),
    },
    stateOfResidence: application.stateOfResidence,
  }
}
