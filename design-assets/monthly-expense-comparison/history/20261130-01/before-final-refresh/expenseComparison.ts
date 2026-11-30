import type { Entry } from '../types'

export interface ExpenseComparisonRow {
  code: string
  current: number
  previous: number
}

/** Entries must use the same display-currency conversion as the monthly summary. */
export function monthlyExpenseComparison(entries: Entry[], month: Date) {
  const monthKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  const currentKey = monthKey(month)
  const previousKey = monthKey(new Date(month.getFullYear(), month.getMonth() - 1, 1))
  const totals = new Map<string, ExpenseComparisonRow>()
  let previousTotal = 0

  for (const entry of entries) {
    if (entry.type !== 'expense') continue
    const current = entry.date.startsWith(currentKey)
    const previous = entry.date.startsWith(previousKey)
    if (!current && !previous) continue
    const row = totals.get(entry.catCode) ?? { code: entry.catCode, current: 0, previous: 0 }
    if (current) row.current += entry.amount
    if (previous) {
      row.previous += entry.amount
      previousTotal += entry.amount
    }
    totals.set(entry.catCode, row)
  }

  // A category with no current spending is hidden only in the list. Its previous
  // spending must still contribute to the total month's percentage change.
  const rows = [...totals.values()]
    .filter((row) => row.current !== 0)
    .sort((a, b) => b.current - a.current || b.previous - a.previous)
  return { previousTotal, rows }
}

export function expenseChange(current: number, previous: number) {
  const delta = current - previous
  return {
    tone: delta > 0 ? 'up' as const : delta < 0 ? 'down' as const : 'flat' as const,
    percentage: previous > 0 ? Math.abs(delta / previous * 100) : delta === 0 ? 0 : null,
  }
}
