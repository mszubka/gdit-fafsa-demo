import { useFormContext } from 'react-hook-form'
import { DateField, SSNField, TextField } from '@/ui/controls/index.ts'
import type { FafsaFormValues } from '../fafsa.schema.ts'
import { useFieldError } from '../hooks/useFieldError.ts'
import { FormSection } from './FormSection.tsx'

export function StudentInformation() {
  const { register } = useFormContext<FafsaFormValues>()
  return (
    <FormSection
      id="student-information"
      title="Student information"
      description="Enter the student's name, a fictional Social Security number, and date of birth."
    >
      <TextField
        id="student-first-name"
        label="First name"
        required
        autoComplete="given-name"
        error={useFieldError('studentInfo.firstName')}
        {...register('studentInfo.firstName')}
      />
      <TextField
        id="student-last-name"
        label="Last name"
        required
        autoComplete="family-name"
        error={useFieldError('studentInfo.lastName')}
        {...register('studentInfo.lastName')}
      />
      <SSNField
        id="student-ssn"
        label="Social Security number"
        required
        helpText="Use a fictional number. Format: XXX-XX-XXXX."
        error={useFieldError('studentInfo.ssn')}
        {...register('studentInfo.ssn')}
      />
      <DateField
        id="student-date-of-birth"
        label="Date of birth"
        required
        helpText="You must be at least 14 years old."
        error={useFieldError('studentInfo.dateOfBirth')}
        {...register('studentInfo.dateOfBirth')}
      />
    </FormSection>
  )
}
