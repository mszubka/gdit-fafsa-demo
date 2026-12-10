import { describe, expect, it } from 'vitest'
import { formatCurrencyOnBlur, MAX_CURRENCY_AMOUNT, parseCurrency } from './currency.ts'

describe('parseCurrency', () => {
  it.each([
    ['0', 0],
    ['0.0', 0],
    ['0.00', 0],
    ['$0', 0],
    ['$0.00', 0],
    ['5000', 5000],
    ['5000.25', 5000.25],
    ['5000.2', 5000.2],
    ['5,000.25', 5000.25],
    ['$5,000.25', 5000.25],
    ['  $1,000.50  ', 1000.5],
    ['999,999,999.99', MAX_CURRENCY_AMOUNT],
  ])('parses %j as %s', (value, expected) => {
    expect(parseCurrency(value)).toEqual({ status: 'ok', value: expected })
  })

  it.each(['', '   '])('treats %j as empty', (value) => {
    expect(parseCurrency(value)).toEqual({ status: 'empty' })
  })

  it.each(['-1000', '-$5,000.25', '-0', '-0.00'])('treats %j as negative', (value) => {
    expect(parseCurrency(value)).toEqual({ status: 'negative' })
  })

  it.each([
    '5000abc',
    '5,00',
    '5,0000',
    '1234,000',
    '5000.251',
    '5000.',
    '$',
    '$$5',
    '$-5',
    '-1,00',
    '1 000',
    '.50',
    '00',
    '1000000000',
    '$1,000,000,000.00',
  ])('rejects %j', (value) => {
    expect(parseCurrency(value)).toEqual({ status: 'invalid' })
  })
})

describe('formatCurrencyOnBlur', () => {
  it('formats valid amounts and keeps a single dollar prefix', () => {
    expect(formatCurrencyOnBlur('5000')).toBe('$5,000.00')
    expect(formatCurrencyOnBlur('5000.2')).toBe('$5,000.20')
    expect(formatCurrencyOnBlur('0')).toBe('$0.00')
    expect(formatCurrencyOnBlur('$5,000.25')).toBe('$5,000.25')
    expect(formatCurrencyOnBlur('$5,000.25').startsWith('$$')).toBe(false)
  })

  it('preserves empty, negative, and malformed input', () => {
    expect(formatCurrencyOnBlur('')).toBe('')
    expect(formatCurrencyOnBlur('-1000')).toBe('-1000')
    expect(formatCurrencyOnBlur('5000abc')).toBe('5000abc')
  })
})
