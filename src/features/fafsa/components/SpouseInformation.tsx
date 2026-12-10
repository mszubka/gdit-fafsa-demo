import { useFormContext, useWatch } from 'react-hook-form'
import { SSNField, TextField } from '@/ui/controls/index.ts'
import type { FafsaFormValues } from '../fafsa.schema.ts'
import { useFieldError } from '../hooks/useFieldError.ts'
import { FormSection } from './FormSection.tsx'

export function SpouseInformation() {
  const maritalStatus = useWatch<FafsaFormValues, 'maritalStatus'>({ name: 'maritalStatus' })
  const { register } = useFormContext<FafsaFormValues>()
  const firstNameError = useFieldError('spouse.firstName')
  const lastNameError = useFieldError('spouse.lastName')
  const ssnError = useFieldError('spouse.ssn')
  if (maritalStatus !== 'married') return null

  return (
    <FormSection
      id="spouse-information"
      title="Spouse information"
      description="Enter your spouse's name and a fictional Social Security number."
    >
      <TextField
        id="spouse-first-name"
        label="Spouse's first name"
        required
        autoComplete="given-name"
        error={firstNameError}
        {...register('spouse.firstName')}
      />
      <TextField
        id="spouse-last-name"
        label="Spouse's last name"
        required
        autoComplete="family-name"
        error={lastNameError}
        {...register('spouse.lastName')}
      />
      <SSNField
        id="spouse-ssn"
        label="Spouse Social Security number"
        required
        helpText="Use a fictional number. Format: XXX-XX-XXXX."
        error={ssnError}
        {...register('spouse.ssn')}
      />
    </FormSection>
  )
}
