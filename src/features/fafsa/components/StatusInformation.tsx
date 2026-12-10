import { useFormContext } from 'react-hook-form'
import { RadioGroup } from '@/ui/controls/index.ts'
import type { FafsaFormValues } from '../fafsa.schema.ts'
import { useFieldError } from '../hooks/useFieldError.ts'
import { FormSection } from './FormSection.tsx'

export function StatusInformation() {
  const { register } = useFormContext<FafsaFormValues>()
  const dependency = register('dependencyStatus')
  const marital = register('maritalStatus')
  return (
    <FormSection
      id="status-information"
      title="Status information"
      description="Your answers decide whether spouse and parent questions are required."
    >
      <RadioGroup
        id="dependency-status"
        className="md:col-span-2"
        legend="Dependency status"
        required
        error={useFieldError('dependencyStatus')}
        name={dependency.name}
        onChange={dependency.onChange}
        onBlur={dependency.onBlur}
        inputRef={dependency.ref}
        options={[
          { id: 'dependency-status-dependent', value: 'dependent', label: 'Dependent' },
          { id: 'dependency-status-independent', value: 'independent', label: 'Independent' },
        ]}
      />
      <RadioGroup
        id="marital-status"
        className="md:col-span-2"
        legend="Marital status"
        required
        error={useFieldError('maritalStatus')}
        name={marital.name}
        onChange={marital.onChange}
        onBlur={marital.onBlur}
        inputRef={marital.ref}
        options={[
          { id: 'marital-status-single', value: 'single', label: 'Single' },
          { id: 'marital-status-married', value: 'married', label: 'Married' },
        ]}
      />
    </FormSection>
  )
}
