import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

const CALENDAR_FORMAT = 'YYYY-MM-DD'

export interface CalendarDate {
  year: number
  month: number
  day: number
}

export interface DateTimeParts extends CalendarDate {
  hour: number
  minute: number
  second: number
  millisecond: number
}

export function currentDateTime(): DateTimeParts {
  const now = dayjs()
  return {
    year: now.year(),
    month: now.month() + 1,
    day: now.date(),
    hour: now.hour(),
    minute: now.minute(),
    second: now.second(),
    millisecond: now.millisecond(),
  }
}

export function parseCalendarDate(value: string): CalendarDate | null {
  const parsed = dayjs(value, CALENDAR_FORMAT, true)
  if (!parsed.isValid()) return null
  return {
    year: parsed.year(),
    month: parsed.month() + 1,
    day: parsed.date(),
  }
}

export function isAfterCalendarDate(date: CalendarDate, asOf: CalendarDate): boolean {
  return compareCalendarDates(date, asOf) > 0
}

export function ageInYears(birth: CalendarDate, asOf: CalendarDate): number {
  let age = asOf.year - birth.year
  if (compareCalendarDates(asOf, anniversary(birth, asOf.year)) < 0) {
    age -= 1
  }
  return age
}

function compareCalendarDates(left: CalendarDate, right: CalendarDate): number {
  if (left.year !== right.year) return left.year - right.year
  if (left.month !== right.month) return left.month - right.month
  return left.day - right.day
}

// A February 29 birthday is observed on March 1 in non-leap years, not February 28.
function anniversary(birth: CalendarDate, year: number): CalendarDate {
  if (birth.month === 2 && birth.day === 29 && !isLeapYear(year)) {
    return { year, month: 3, day: 1 }
  }
  return { year, month: birth.month, day: birth.day }
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}
