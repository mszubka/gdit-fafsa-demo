import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { emptyFafsaFormValues } from '../fafsa.defaults.ts'
import { createFafsaSchema, type FafsaApplication, type FafsaFormValues } from '../fafsa.schema.ts'

export function useFAFSAForm() {
  return useForm<FafsaFormValues, unknown, FafsaApplication>({
    resolver: zodResolver(createFafsaSchema()),
    defaultValues: emptyFafsaFormValues,
    mode: 'onTouched',
    reValidateMode: 'onChange',
    shouldUnregister: true,
    shouldFocusError: false,
  })
}
