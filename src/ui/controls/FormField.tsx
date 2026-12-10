import type { ReactNode } from 'react'

type FormFieldProps = {
  id: string
  label: string
  required?: boolean
  helpText?: string
  error?: string
  className?: string
  children: ReactNode
}

export function FormField({
  id,
  label,
  required = false,
  helpText,
  error,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={className ? `flex min-w-0 flex-col gap-1 ${className}` : 'flex min-w-0 flex-col gap-1'}>
      <label htmlFor={id} className="font-semibold text-text-primary">
        {required ? `${label} (required)` : label}
      </label>
      {helpText ? (
        <p id={`${id}-help`} className="text-sm text-text-secondary">
          {helpText}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex gap-2 text-sm text-error-text">
          <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 size-4 shrink-0 fill-error-accent">
            <path d="M8 1.2 15 14.2H1L8 1.2Zm0 4.4-.75 3.8h1.5L8 5.6ZM8.8 12a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0Z" />
          </svg>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
