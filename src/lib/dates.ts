/** The user's time zone, as an IANA name. */
export const userTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

/** Reads "2026-12-21" as that day here. `new Date()` alone would read it in UTC, the day before in America. */
export function parseDay(day: string): Date {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number)
  return new Date(year, month - 1, date)
}

const SHORT_DAY = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" })
const MONTH = new Intl.DateTimeFormat("fr-FR", { month: "long" })

/** "21 déc." */
export const formatShortDay = (date: Date) => SHORT_DAY.format(date)

/** "décembre" */
export const formatMonth = (date: Date) => MONTH.format(date)

/** "27 février", "1er mars" */
export const formatDay = (date: Date) => `${date.getDate() === 1 ? "1er" : date.getDate()} ${formatMonth(date)}`

/** The same day some months later, or the last day of a shorter month. */
export function addMonths(date: Date, months: number): Date {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate()
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay))
}

/** Whole days from one day to another, whatever the hour and the clock changes between them. */
export function daysBetween(from: Date, to: Date): number {
  const utc = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round((utc(to) - utc(from)) / 86_400_000)
}
