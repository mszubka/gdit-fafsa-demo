import type { ChangeEvent, FocusEvent } from 'react'

export function applyBlurFormat(
  event: FocusEvent<HTMLInputElement>,
  format: (value: string) => string,
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void,
) {
  const formatted = format(event.currentTarget.value)
  if (formatted === event.currentTarget.value) return
  event.currentTarget.value = formatted
  onChange?.(event as unknown as ChangeEvent<HTMLInputElement>)
}
