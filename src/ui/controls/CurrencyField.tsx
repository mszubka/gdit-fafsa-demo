import { formatCurrencyOnBlur } from '@/utils/currency.ts'
import { applyBlurFormat } from './blurFormat.ts'
import { TextField, type TextFieldProps } from './TextField.tsx'

export function CurrencyField({ onBlur, onChange, ...props }: TextFieldProps) {
  return (
    <TextField
      {...props}
      inputMode="decimal"
      autoComplete="off"
      onChange={onChange}
      onBlur={(event) => {
        applyBlurFormat(event, formatCurrencyOnBlur, onChange)
        onBlur?.(event)
      }}
    />
  )
}
