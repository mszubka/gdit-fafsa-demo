import type { ComponentProps } from 'react'
import { controlClassName, describedBy } from './fieldIds.ts'
import { FormField } from './FormField.tsx'

export type TextFieldProps = {
  id: string
  label: string
  required?: boolean
  helpText?: string
  error?: string
  fieldClassName?: string
} & Omit<ComponentProps<'input'>, 'id'>

export function TextField({
  id,
  label,
  required = false,
  helpText,
  error,
  fieldClassName,
  ...inputProps
}: TextFieldProps) {
  return (
    <FormField
      id={id}
      label={label}
      required={required}
      helpText={helpText}
      error={error}
      className={fieldClassName}
    >
      <input
        {...inputProps}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, helpText, error)}
        className={controlClassName(Boolean(error))}
      />
    </FormField>
  )
}
