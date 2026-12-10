/**
 * Amounts are parsed as integer cents so two-decimal currency stays exact.
 * The accepted range is 0 through 999,999,999.99.
 */
export const MAX_CURRENCY_AMOUNT = 999_999_999.99

const AMOUNT =
  '(?:0|[1-9]\\d{0,2}(?:,\\d{3})*|[1-9]\\d*)(?:\\.\\d{1,2})?'
const POSITIVE_AMOUNT = new RegExp(`^\\$?${AMOUNT}$`)
const NEGATIVE_AMOUNT = new RegExp(`^-\\$?${AMOUNT}$`)

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export type CurrencyParseResult =
  | { status: 'ok'; value: number }
  | { status: 'empty' }
  | { status: 'negative' }
  | { status: 'invalid' }

export function parseCurrency(value: string): CurrencyParseResult {
  const trimmed = value.trim()
  if (trimmed === '') return { status: 'empty' }
  if (NEGATIVE_AMOUNT.test(trimmed)) return { status: 'negative' }
  if (!POSITIVE_AMOUNT.test(trimmed)) return { status: 'invalid' }

  const cents = toCents(trimmed.replaceAll('$', '').replaceAll(',', ''))
  if (cents === null) return { status: 'invalid' }
  return { status: 'ok', value: cents / 100 }
}

export function formatCurrencyOnBlur(value: string): string {
  const parsed = parseCurrency(value)
  if (parsed.status !== 'ok') return value
  return currencyFormatter.format(parsed.value)
}

function toCents(unsigned: string): number | null {
  const dot = unsigned.indexOf('.')
  const whole = dot === -1 ? unsigned : unsigned.slice(0, dot)
  const fraction = dot === -1 ? '' : unsigned.slice(dot + 1)
  if (whole.length > 9) return null
  const fractionCents = fraction === '' ? 0 : Number(fraction.padEnd(2, '0'))
  return Number(whole) * 100 + fractionCents
}
