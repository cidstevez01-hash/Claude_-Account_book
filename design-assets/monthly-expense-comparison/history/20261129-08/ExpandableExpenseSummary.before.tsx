import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Category, Entry } from '../../types'
import { catLabel } from '../../lib/catalogLabel'
import { useI18n } from '../../lib/i18n'
import { formatCurrency } from '../../data/currencyDisplay'
import { expenseChange, monthlyExpenseComparison } from '../../data/expenseComparison'
import './ExpandableExpenseSummary.css'

interface Props {
  entries: Entry[]
  categories: Category[]
  month: Date
  currency: string
  amount: number
}

export function ExpandableExpenseSummary({ entries, categories, month, currency, amount }: Props) {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const { previousTotal, rows } = useMemo(() => monthlyExpenseComparison(entries, month), [entries, month])

  function change(current: number, previous: number) {
    const { tone, percentage } = expenseChange(current, previous)
    const value = percentage === null ? t('expenseComparisonNew') : `${percentage.toFixed(1)}%`
    return { tone, text: `${tone === 'up' ? '↑' : tone === 'down' ? '↓' : '—'} ${value}` }
  }

  const total = change(amount, previousTotal)
  const title = t('monthExpense')
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      const target = event.target as Node
      if (!button.current?.contains(target) && !panel.current?.contains(target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return <>
    <button
      ref={button}
      type="button"
      className="autumn-summary-tile flex-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-sm text-center expandable-expense-tile"
      data-expense-summary
      data-open={open}
      aria-expanded={open}
      aria-controls={panelId}
      aria-label={`${title} ${formatCurrency(amount, currency)} ${total.text}、${t('expenseComparisonAria')}`}
      onClick={() => setOpen((value) => !value)}
    >
      <span className="expense-title-line">
        <span className="text-label-caps font-sans text-on-surface-variant uppercase">{title}</span>
        <span className="expense-total-change" data-tone={total.tone}>{total.text}</span>
      </span>
      <span className="font-serif text-stat-figure font-semibold text-primary expense-summary-amount">{formatCurrency(amount, currency)}</span>
      <i className="expense-disclosure" aria-hidden="true" />
    </button>
    <div
      ref={panel}
      id={panelId}
      className="expense-category-comparison"
      data-expense-details
      data-open={open}
      role="region"
      aria-label={t('expenseComparisonAria')}
      aria-hidden={!open}
      inert={!open}
    >
      {rows.map((row) => {
        const category = categories.find((item) => item.code === row.code)
        const value = change(row.current, row.previous)
        return <div key={row.code} className="expense-change-row" data-category={row.code}>
          <span className="expense-change-category">
            <i aria-hidden="true" style={{ background: category?.color ?? 'var(--expand-accent)' }} />
            {category ? catLabel(category, lang) : row.code}
          </span>
          <span className="expense-change-amount">{formatCurrency(row.current, currency)}</span>
          <span data-tone={value.tone} className="expense-change-value">{value.text}</span>
        </div>
      })}
      {rows.length === 0 && <span className="expense-change-empty">—</span>}
    </div>
  </>
}
