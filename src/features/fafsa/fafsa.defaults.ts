import type { FafsaFormValues } from './fafsa.schema.ts'

export const emptyFafsaFormValues: FafsaFormValues = {
  studentInfo: {
    firstName: '',
    lastName: '',
    ssn: '',
    dateOfBirth: '',
  },
  dependencyStatus: '',
  maritalStatus: '',
  spouse: {
    firstName: '',
    lastName: '',
    ssn: '',
  },
  household: {
    numberInHousehold: '',
    numberInCollege: '',
  },
  income: {
    studentIncome: '',
    parentIncome: '',
  },
  stateOfResidence: '',
}
