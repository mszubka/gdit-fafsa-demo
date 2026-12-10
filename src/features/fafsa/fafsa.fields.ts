import type { FieldErrors, FieldPath } from 'react-hook-form'
import type { ErrorSummaryItem } from '@/ui/feedback/ErrorSummary.tsx'
import type { FafsaFormValues } from './fafsa.schema.ts'

export type FafsaFieldName = FieldPath<FafsaFormValues>

type FafsaField = {
  name: FafsaFieldName
  id: string
  label: string
  targetId: string
}

export const FAFSA_FIELDS = [
  {
    name: 'studentInfo.firstName',
    id: 'student-first-name',
    label: 'First name',
    targetId: 'student-first-name',
  },
  {
    name: 'studentInfo.lastName',
    id: 'student-last-name',
    label: 'Last name',
    targetId: 'student-last-name',
  },
  {
    name: 'studentInfo.ssn',
    id: 'student-ssn',
    label: 'Social Security number',
    targetId: 'student-ssn',
  },
  {
    name: 'studentInfo.dateOfBirth',
    id: 'student-date-of-birth',
    label: 'Date of birth',
    targetId: 'student-date-of-birth',
  },
  {
    name: 'dependencyStatus',
    id: 'dependency-status',
    label: 'Dependency status',
    targetId: 'dependency-status-dependent',
  },
  {
    name: 'maritalStatus',
    id: 'marital-status',
    label: 'Marital status',
    targetId: 'marital-status-single',
  },
  {
    name: 'spouse.firstName',
    id: 'spouse-first-name',
    label: "Spouse's first name",
    targetId: 'spouse-first-name',
  },
  {
    name: 'spouse.lastName',
    id: 'spouse-last-name',
    label: "Spouse's last name",
    targetId: 'spouse-last-name',
  },
  {
    name: 'spouse.ssn',
    id: 'spouse-ssn',
    label: 'Spouse Social Security number',
    targetId: 'spouse-ssn',
  },
  {
    name: 'household.numberInHousehold',
    id: 'number-in-household',
    label: 'Number in household',
    targetId: 'number-in-household',
  },
  {
    name: 'household.numberInCollege',
    id: 'number-in-college',
    label: 'Number in college',
    targetId: 'number-in-college',
  },
  {
    name: 'income.studentIncome',
    id: 'student-income',
    label: 'Student income',
    targetId: 'student-income',
  },
  {
    name: 'income.parentIncome',
    id: 'parent-income',
    label: 'Parent income',
    targetId: 'parent-income',
  },
  {
    name: 'stateOfResidence',
    id: 'state-of-residence',
    label: 'State of legal residence',
    targetId: 'state-of-residence',
  },
] as const satisfies readonly FafsaField[]

export function errorSummaryItems(errors: FieldErrors<FafsaFormValues>): ErrorSummaryItem[] {
  return FAFSA_FIELDS.flatMap((field) => {
    const message = messageAt(errors, field.name)
    if (!message) return []
    return [
      {
        id: field.id,
        label: field.label,
        message,
        targetId: field.targetId,
      },
    ]
  })
}

function messageAt(errors: FieldErrors<FafsaFormValues>, name: string) {
  const node = name.split('.').reduce<unknown>((current, key) => {
    if (!current || typeof current !== 'object') return undefined
    return (current as Record<string, unknown>)[key]
  }, errors)
  if (!node || typeof node !== 'object' || !('message' in node)) return undefined
  return typeof node.message === 'string' ? node.message : undefined
}
