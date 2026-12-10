import { TextField, type TextFieldProps } from './TextField.tsx'

export function NumberField(props: TextFieldProps) {
  return <TextField {...props} type="number" inputMode="numeric" min={1} step={1} />
}
