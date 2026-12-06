import { firstOfMonthStr, lastOfMonthStr } from './date'

export interface DayRange { startDate: string; endDate: string }
export type DashboardRangeMode = 'current-month' | 'manual'
export type DashboardRangePaging = 'month' | 'days'
export interface DashboardRangeSelection extends DayRange { mode: DashboardRangeMode; paging: DashboardRangePaging }
export type RangeDirection = 'previous' | 'next'

const DAY = 86_400_000
function dayNumber(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  date.setUTCHours(0, 0, 0, 0)
  if (year < 1 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return date.getTime() / DAY
}

export function validDayRange(range: DayRange): boolean {
  const start = dayNumber(range.startDate), end = dayNumber(range.endDate)
  return start != null && end != null && start <= end
}

export function currentDashboardMonth(now = new Date()): DayRange {
  return { startDate: firstOfMonthStr(now), endDate: lastOfMonthStr(now) }
}

export function isCurrentDashboardMonth(range: DayRange, now = new Date()): boolean {
  const current = currentDashboardMonth(now)
  return range.startDate === current.startDate && range.endDate === current.endDate
}

export function dashboardRangePaging(range: DayRange): DashboardRangePaging {
  if (!validDayRange(range)) return 'days'
  const [year, month] = range.startDate.split('-').map(Number)
  const calendarMonth = currentDashboardMonth(new Date(year, month - 1, 1))
  return range.startDate === calendarMonth.startDate && range.endDate === calendarMonth.endDate ? 'month' : 'days'
}

/** Keep the original paging intent even if a custom window happens to land on a whole month. */
export function shiftDashboardRange(range: DayRange, direction: RangeDirection, paging = dashboardRangePaging(range)): DayRange {
  if (!validDayRange(range)) return range
  const [year, month] = range.startDate.split('-').map(Number)
  const step = direction === 'next' ? 1 : -1
  if (paging === 'month') {
    const next = currentDashboardMonth(new Date(year, month - 1 + step, 1))
    return validDayRange(next) ? next : range
  }
  const start = dayNumber(range.startDate)!, end = dayNumber(range.endDate)!
  const offset = step * (end - start + 1)
  const format = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)
  const next = { startDate: format(start + offset), endDate: format(end + offset) }
  return validDayRange(next) ? next : range
}
