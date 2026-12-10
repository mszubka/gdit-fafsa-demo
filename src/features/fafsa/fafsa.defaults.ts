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
  household: {
    numberInHousehold: '',
    numberInCollege: '',
  },
  income: {
    studentIncome: '',
  },
  stateOfResidence: '',
}
