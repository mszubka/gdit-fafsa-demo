import { useFormContext, useWatch } from 'react-hook-form'
import { CurrencyField } from '@/ui/controls/index.ts'
import type { FafsaFormValues } from '../fafsa.schema.ts'
import { useFieldError } from '../hooks/useFieldError.ts'
import { FormSection } from './FormSection.tsx'

export function FinancialInformation() {
  const dependencyStatus = useWatch<FafsaFormValues, 'dependencyStatus'>({
    name: 'dependencyStatus',
  })
  const { register } = useFormContext<FafsaFormValues>()
  const studentIncomeError = useFieldError('income.studentIncome')
  const parentIncomeError = useFieldError('income.parentIncome')
  const showParentIncome = dependencyStatus === 'dependent'

  return (
    <FormSection
      id="financial-information"
      title="Financial information"
      description="Enter yearly amounts. Zero is allowed when there is no income."
    >
      <CurrencyField
        id="student-income"
        label="Student income"
        required
        helpText="Enter 0 if you have no income."
        error={studentIncomeError}
        {...register('income.studentIncome')}
      />
      {showParentIncome ? (
        <CurrencyField
          id="parent-income"
          label="Parent income"
          required
          helpText="Enter 0 if they have no income."
          error={parentIncomeError}
          {...register('income.parentIncome')}
        />
      ) : null}
    </FormSection>
  )
}
