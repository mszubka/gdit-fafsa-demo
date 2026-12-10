import { formatSsnOnBlur } from '@/utils/ssn.ts'
import { applyBlurFormat } from './blurFormat.ts'
import { TextField, type TextFieldProps } from './TextField.tsx'

export function SSNField({ onBlur, onChange, ...props }: TextFieldProps) {
  return (
    <TextField
      {...props}
      inputMode="numeric"
      autoComplete="off"
      onChange={onChange}
      onBlur={(event) => {
        applyBlurFormat(event, formatSsnOnBlur, onChange)
        onBlur?.(event)
      }}
    />
  )
}
