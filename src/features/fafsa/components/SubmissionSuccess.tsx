import type { Ref } from 'react'

type SubmissionSuccessProps = {
  headingRef: Ref<HTMLHeadingElement>
  onStartNew: () => void
}

export function SubmissionSuccess({ headingRef, onStartNew }: SubmissionSuccessProps) {
  return (
    <div className="rounded-lg border border-success-border bg-success-background p-6 text-success-text">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-focus"
      >
        Application validated successfully.
      </h1>
      <p className="mt-3">
        Your application has passed all required validation checks. This is a demonstration
        application, and your information has not been submitted to any government agency.
      </p>
      <button
        type="button"
        className="mt-6 inline-flex min-h-11 max-w-full items-center justify-center rounded-md border border-brand-700 bg-surface-card px-5 text-center font-semibold whitespace-normal text-brand-700 hover:bg-brand-50"
        onClick={onStartNew}
      >
        Start New Application
      </button>
    </div>
  )
}
