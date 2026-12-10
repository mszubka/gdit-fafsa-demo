import { useWatch } from 'react-hook-form'
import { ErrorSummary, type ErrorSummaryItem } from '@/ui/feedback/ErrorSummary.tsx'
import type { Ref } from 'react'
import type { FafsaFormValues } from '../fafsa.schema.ts'
import { FinancialInformation } from './FinancialInformation.tsx'
import { HouseholdInformation } from './HouseholdInformation.tsx'
import { ResidenceInformation } from './ResidenceInformation.tsx'
import { SpouseInformation } from './SpouseInformation.tsx'
import { StatusInformation } from './StatusInformation.tsx'
import { StudentInformation } from './StudentInformation.tsx'

type FAFSAFormProps = {
  summaryItems: readonly ErrorSummaryItem[]
  summaryHeadingRef: Ref<HTMLHeadingElement>
  onSubmit: () => void
}

export function FAFSAForm({ summaryItems, summaryHeadingRef, onSubmit }: FAFSAFormProps) {
  const maritalStatus = useWatch<FafsaFormValues, 'maritalStatus'>({ name: 'maritalStatus' })
  const dependencyStatus = useWatch<FafsaFormValues, 'dependencyStatus'>({
    name: 'dependencyStatus',
  })
  const statusMessage = [
    maritalStatus === 'married' ? 'Spouse information is now shown.' : '',
    dependencyStatus === 'dependent' ? 'Parent income is now required.' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <form className="mt-8 space-y-8" noValidate onSubmit={onSubmit}>
      <div aria-live="polite" className="sr-only">
        {statusMessage}
      </div>
      {summaryItems.length > 0 ? (
        <ErrorSummary items={summaryItems} headingRef={summaryHeadingRef} />
      ) : null}
      <StudentInformation />
      <StatusInformation />
      <SpouseInformation />
      <HouseholdInformation />
      <FinancialInformation />
      <ResidenceInformation />
      <div className="border-t border-border-subtle pt-6">
        <button
          type="submit"
          className="inline-flex min-h-11 max-w-full items-center justify-center rounded-md bg-primary px-5 text-center font-semibold whitespace-normal text-text-inverse hover:bg-primary-hover"
        >
          Submit Application
        </button>
      </div>
    </form>
  )
}
