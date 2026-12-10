import { useFormContext } from 'react-hook-form'
import { US_STATES } from '@/constants/states.ts'
import { SelectField } from '@/ui/controls/index.ts'
import type { FafsaFormValues } from '../fafsa.schema.ts'
import { useFieldError } from '../hooks/useFieldError.ts'
import { FormSection } from './FormSection.tsx'

export function ResidenceInformation() {
  const { register } = useFormContext<FafsaFormValues>()
  return (
    <FormSection
      id="residence-information"
      title="Residence"
      description="Choose the state of legal residence, including the District of Columbia."
    >
      <SelectField
        id="state-of-residence"
        label="State of legal residence"
        required
        autoComplete="address-level1"
        placeholder="Select a state"
        error={useFieldError('stateOfResidence')}
        options={US_STATES.map((state) => ({ value: state.code, label: state.name }))}
        {...register('stateOfResidence')}
      />
    </FormSection>
  )
}
