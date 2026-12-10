import type { FieldPath } from 'react-hook-form'
import { useFormContext } from 'react-hook-form'
import type { FafsaFormValues } from '../fafsa.schema.ts'

export function useFieldError(name: FieldPath<FafsaFormValues>) {
  const { getFieldState, formState } = useFormContext<FafsaFormValues, unknown, FafsaFormValues>()
  return getFieldState(name, formState).error?.message
}
