import { describe, expect, it } from 'vitest'
import {
  ageInYears,
  currentDateTime,
  isAfterCalendarDate,
  parseCalendarDate,
  type CalendarDate,
} from './datetime.ts'

const reference: CalendarDate = { year: 2026, month: 12, day: 9 }

describe('parseCalendarDate', () => {
  it('parses a strict calendar date', () => {
    expect(parseCalendarDate('2026-12-09')).toEqual(reference)
    expect(parseCalendarDate('2012-02-29')).toEqual({ year: 2012, month: 2, day: 29 })
    expect(parseCalendarDate('2000-02-29')).toEqual({ year: 2000, month: 2, day: 29 })
  })

  it.each([
    '',
    '2015-02-31',
    '2023-02-29',
    '2015-13-01',
    '2015-00-10',
    '2015/01/01',
    '15-01-01',
    '2015-1-01',
    ' 2015-01-01',
    '20150101',
  ])('rejects %j', (value) => {
    expect(parseCalendarDate(value)).toBeNull()
  })
})

describe('ageInYears', () => {
  it('is 14 on the birthday and 13 the day before', () => {
    expect(ageInYears({ year: 2012, month: 12, day: 9 }, reference)).toBe(14)
    expect(ageInYears({ year: 2012, month: 12, day: 10 }, reference)).toBe(13)
  })

  it('observes a February 29 birthday on March 1 in a non-leap year', () => {
    const birth = { year: 2012, month: 2, day: 29 }
    expect(ageInYears(birth, { year: 2026, month: 2, day: 28 })).toBe(13)
    expect(ageInYears(birth, { year: 2026, month: 3, day: 1 })).toBe(14)
  })

  it('keeps February 29 when the later year is a leap year', () => {
    const birth = { year: 2012, month: 2, day: 29 }
    expect(ageInYears(birth, { year: 2024, month: 2, day: 28 })).toBe(11)
    expect(ageInYears(birth, { year: 2024, month: 2, day: 29 })).toBe(12)
  })

  it('does not treat century years divisible by 100 as leap years unless divisible by 400', () => {
    const birth = { year: 1896, month: 2, day: 29 }
    expect(ageInYears(birth, { year: 1900, month: 2, day: 28 })).toBe(3)
    expect(ageInYears(birth, { year: 1900, month: 3, day: 1 })).toBe(4)
    expect(ageInYears(birth, { year: 2000, month: 2, day: 29 })).toBe(104)
  })

  it('is negative when the birth date is in the future', () => {
    expect(ageInYears({ year: 2027, month: 1, day: 1 }, reference)).toBeLessThan(0)
  })
})

describe('isAfterCalendarDate', () => {
  it('compares calendar dates without using timestamps', () => {
    expect(isAfterCalendarDate({ year: 2026, month: 12, day: 10 }, reference)).toBe(true)
    expect(isAfterCalendarDate(reference, reference)).toBe(false)
    expect(isAfterCalendarDate({ year: 2026, month: 11, day: 30 }, reference)).toBe(false)
  })
})

describe('currentDateTime', () => {
  it('returns the local date and time', () => {
    const before = Date.now()
    const parts = currentDateTime()
    const after = Date.now()
    const actual = new Date(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      parts.millisecond,
    ).getTime()

    expect(actual).toBeGreaterThanOrEqual(before)
    expect(actual).toBeLessThanOrEqual(after)
  })
})
