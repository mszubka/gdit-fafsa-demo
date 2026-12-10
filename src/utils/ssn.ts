const DIGITS_AND_HYPHENS = /^[\d-]*$/
const FORMATTED_SSN = /^\d{3}-\d{2}-\d{4}$/

export function formatSsnOnBlur(value: string): string {
  if (!DIGITS_AND_HYPHENS.test(value)) return value

  const digits = value.replaceAll('-', '')
  if (digits.length <= 3) return digits
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`
}

export function isFormattedSsn(value: string): boolean {
  return FORMATTED_SSN.test(value)
}
