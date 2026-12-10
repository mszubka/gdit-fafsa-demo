import { useEffect } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { NumberField } from '@/ui/controls/index.ts'
import type { FafsaFormValues } from '../fafsa.schema.ts'
import { useFieldError } from '../hooks/useFieldError.ts'
import { FormSection } from './FormSection.tsx'

export function HouseholdInformation() {
  const { register, trigger, formState } = useFormContext<FafsaFormValues>()
  const householdCount = useWatch<FafsaFormValues, 'household.numberInHousehold'>({
    name: 'household.numberInHousehold',
  })
  const collegeTouched = formState.touchedFields.household?.numberInCollege
  const submitted = formState.isSubmitted

  useEffect(() => {
    if (!collegeTouched && !submitted) return
    void trigger('household.numberInCollege')
  }, [householdCount, collegeTouched, submitted, trigger])

  return (
    <FormSection
      id="household-information"
      title="Household information"
      description="Count yourself in the household. College cannot be higher than the household."
    >
      <NumberField
        id="number-in-household"
        label="Number in household"
        required
        error={useFieldError('household.numberInHousehold')}
        {...register('household.numberInHousehold')}
      />
      <NumberField
        id="number-in-college"
        label="Number in college"
        required
        error={useFieldError('household.numberInCollege')}
        {...register('household.numberInCollege')}
      />
    </FormSection>
  )
}
