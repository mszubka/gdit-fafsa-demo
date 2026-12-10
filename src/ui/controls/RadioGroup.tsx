import type { ChangeEventHandler, FocusEventHandler, Ref } from 'react'
import { describedBy } from './fieldIds.ts'

export type RadioOption = {
  id: string
  value: string
  label: string
}

type RadioGroupProps = {
  id: string
  legend: string
  required?: boolean
  error?: string
  helpText?: string
  options: readonly RadioOption[]
  name: string
  onChange: ChangeEventHandler<HTMLInputElement>
  onBlur: FocusEventHandler<HTMLInputElement>
  inputRef: Ref<HTMLInputElement>
  className?: string
}

export function RadioGroup({
  id,
  legend,
  required = false,
  error,
  helpText,
  options,
  name,
  onChange,
  onBlur,
  inputRef,
  className,
}: RadioGroupProps) {
  const described = describedBy(id, helpText, error)
  return (
    <fieldset
      className={className ? `min-w-0 ${className}` : 'min-w-0'}
      aria-invalid={error ? true : undefined}
    >
      <legend className="font-semibold text-text-primary">
        {required ? `${legend} (required)` : legend}
      </legend>
      {helpText ? (
        <p id={`${id}-help`} className="mt-1 text-sm text-text-secondary">
          {helpText}
        </p>
      ) : null}
      <div className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            htmlFor={option.id}
            className="flex min-h-11 min-w-0 items-center gap-3 rounded-md border border-border-control bg-surface-control px-3 text-text-primary hover:border-brand-700 hover:bg-brand-50 has-[:checked]:border-brand-900 has-[:checked]:bg-selected has-[:checked]:text-brand-900"
          >
            <input
              ref={inputRef}
              id={option.id}
              name={name}
              type="radio"
              value={option.value}
              required={required}
              aria-describedby={described}
              onChange={onChange}
              onBlur={onBlur}
              className="size-4 accent-brand-800"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-error-text">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}
