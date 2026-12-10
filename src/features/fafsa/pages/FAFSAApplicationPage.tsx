import { useEffect, useRef, useState } from 'react'
import { FormProvider } from 'react-hook-form'
import { AppBanner } from '@/ui/layout/AppBanner.tsx'
import { AppFooter } from '@/ui/layout/AppFooter.tsx'
import { AppHeader } from '@/ui/layout/AppHeader.tsx'
import { emptyFafsaFormValues } from '../fafsa.defaults.ts'
import { errorSummaryItems } from '../fafsa.fields.ts'
import { useFAFSAForm } from '../hooks/useFAFSAForm.ts'
import { FAFSAForm } from '../components/FAFSAForm.tsx'
import { SubmissionSuccess } from '../components/SubmissionSuccess.tsx'

const LOGO_ALT = 'FAFSA — Free Application for Federal Student Aid'

export function FAFSAApplicationPage() {
  const methods = useFAFSAForm()
  const [succeeded, setSucceeded] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const summaryHeadingRef = useRef<HTMLHeadingElement>(null)
  const pageHeadingRef = useRef<HTMLHeadingElement>(null)
  const successHeadingRef = useRef<HTMLHeadingElement>(null)
  const [pendingFocus, setPendingFocus] = useState<'summary' | 'success' | 'page' | null>(null)
  const summaryItems = showSummary ? errorSummaryItems(methods.formState.errors) : []

  useEffect(() => {
    if (!pendingFocus) return
    const heading =
      pendingFocus === 'summary'
        ? summaryHeadingRef.current
        : pendingFocus === 'success'
          ? successHeadingRef.current
          : pageHeadingRef.current
    if (!heading) return
    heading.focus()
    setPendingFocus(null)
  }, [pendingFocus, succeeded, summaryItems.length])

  function handleStartNew() {
    methods.reset(emptyFafsaFormValues)
    setShowSummary(false)
    setSucceeded(false)
    setPendingFocus('page')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-md focus:bg-surface-card focus:px-3 focus:py-2 focus:text-brand-900"
      >
        Skip to main content
      </a>
      <AppHeader />
      <AppBanner
        leftSrc="/assets/banner-left.gif"
        midSrc="/assets/banner-mid.gif"
        rightSrc="/assets/banner-right.gif"
        logoSrc="/assets/fafsa-logo.png"
        logoAlt={LOGO_ALT}
        logoWidth={2014}
        logoHeight={286}
      />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {succeeded ? (
          <SubmissionSuccess headingRef={successHeadingRef} onStartNew={handleStartNew} />
        ) : (
          <div className="rounded-lg border border-border-subtle bg-surface-card p-4 shadow-sm sm:p-8">
            <h1
              ref={pageHeadingRef}
              tabIndex={-1}
              className="focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-focus"
            >
              FAFSA demonstration
            </h1>
            <p className="mt-3 text-text-secondary">
              Fields marked (required) must be completed before you submit.
            </p>
            <p className="mt-4 rounded-md border border-info-border bg-info-background px-4 py-3 text-info-text">
              This is a demonstration application. Please use fictional information only. Your
              information is not submitted or stored.
            </p>
            <FormProvider {...methods}>
              <FAFSAForm
                summaryItems={summaryItems}
                summaryHeadingRef={summaryHeadingRef}
                onSubmit={methods.handleSubmit(
                  () => {
                    methods.reset(emptyFafsaFormValues)
                    setShowSummary(false)
                    setSucceeded(true)
                    setPendingFocus('success')
                  },
                  () => {
                    setShowSummary(true)
                    setPendingFocus('summary')
                  },
                )}
              />
            </FormProvider>
          </div>
        )}
      </main>
      <AppFooter />
    </div>
  )
}
