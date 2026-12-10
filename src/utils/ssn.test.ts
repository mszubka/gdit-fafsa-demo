import { describe, expect, it } from 'vitest'
import { formatSsnOnBlur, isFormattedSsn } from './ssn.ts'

describe('formatSsnOnBlur', () => {
  it.each([
    ['', ''],
    ['---', ''],
    ['123', '123'],
    ['1234', '123-4'],
    ['12345', '123-45'],
    ['123456', '123-45-6'],
    ['123456789', '123-45-6789'],
    ['001234567', '001-23-4567'],
    ['1234412332', '123-44-12332'],
    ['123-45-6789', '123-45-6789'],
    ['12-3456789', '123-45-6789'],
    ['123-45-678a', '123-45-678a'],
    ['12a-3', '12a-3'],
  ])('formats %j as %j', (value, expected) => {
    expect(formatSsnOnBlur(value)).toBe(expected)
  })
})

describe('isFormattedSsn', () => {
  it('accepts nine digits with leading zeros in the final format', () => {
    expect(isFormattedSsn('123-45-6789')).toBe(true)
    expect(isFormattedSsn('001-23-4567')).toBe(true)
  })

  it.each(['', '123456789', '123-45-678', '123-44-12332', '123-45-678a', '12-3456789'])(
    'rejects %j',
    (value) => {
      expect(isFormattedSsn(value)).toBe(false)
    },
  )
})
