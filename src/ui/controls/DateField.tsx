import { TextField, type TextFieldProps } from './TextField.tsx'

export function DateField(props: TextFieldProps) {
  return <TextField {...props} type="date" autoComplete="bday" />
}
