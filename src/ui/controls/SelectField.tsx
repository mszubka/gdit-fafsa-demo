import type { ComponentProps } from 'react'
import { controlClassName, describedBy } from './fieldIds.ts'
import { FormField } from './FormField.tsx'

type SelectFieldProps = {
  id: string
  label: string
  required?: boolean
  helpText?: string
  error?: string
  fieldClassName?: string
  placeholder: string
  options: readonly { value: string; label: string }[]
} & Omit<ComponentProps<'select'>, 'id'>

export function SelectField({
  id,
  label,
  required = false,
  helpText,
  error,
  fieldClassName,
  placeholder,
  options,
  ...selectProps
}: SelectFieldProps) {
  return (
    <FormField
      id={id}
      label={label}
      required={required}
      helpText={helpText}
      error={error}
      className={fieldClassName}
    >
      <select
        {...selectProps}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, helpText, error)}
        className={controlClassName(Boolean(error))}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  )
}
