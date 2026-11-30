import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { Category, Entry } from '../../types'
import { catLabel } from '../../lib/catalogLabel'
import { useI18n } from '../../lib/i18n'
import { formatCurrency } from '../../data/currencyDisplay'
import { expenseChange, monthlyExpenseComparison } from '../../data/expenseComparison'
import './ExpandableExpenseSummary.css'

interface Props { entries: Entry[]; categories: Category[]; month: Date; currency: string; amount: number }
// Preview module is served at the original component URL by the isolated Vite server.
// Does not modify the production App. Records here are read-only browsing samples.
export function ExpandableExpenseSummary({ entries, categories, month, currency, amount }: Props) {
  const { t, lang } = useI18n()
  const ja = lang === 'ja'
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [placement, setPlacement] = useState<CSSProperties | null>(null)
  const button = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null), savedScroll = useRef(0)
  const panelId = useId()
  const { previousTotal, rows } = useMemo(() => monthlyExpenseComparison(entries, month), [entries, month])
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
  const chosen = categories.find(c => c.code === selected)
  const details = entries.filter(e => e.type === 'expense' && e.catCode === selected && e.date.startsWith(monthKey)).sort((a, b) => b.date.localeCompare(a.date))
  const groups = new Map<string, Entry[]>()
  for (const entry of details) groups.set(entry.date, [...(groups.get(entry.date) ?? []), entry])
  function change(current: number, previous: number) {
    const { tone, percentage } = expenseChange(current, previous)
    return { tone, text: `${tone === 'up' ? '↑' : tone === 'down' ? '↓' : '—'} ${percentage === null ? t('expenseComparisonNew') : percentage.toFixed(1) + '%'}` }
  }
  const total = change(amount, previousTotal)
  useLayoutEffect(() => {
    if (!open || !button.current) return
    const position = () => {
      const tile = button.current!, host = tile.parentElement!, box = host.getBoundingClientRect(), anchor = tile.getBoundingClientRect()
      const viewport = window.visualViewport?.height ?? window.innerHeight
      const navTop = document.querySelector('.bottom-nav-shell')?.getBoundingClientRect().top ?? viewport - 16
      const top = anchor.bottom + 8, height = Math.max(110, Math.min(viewport * .6, 420, navTop - top - 12))
      const colors = getComputedStyle(host), variables: Record<string, string> = {}
      for (const key of ['--expand-accent', '--expand-up', '--expand-down', '--expand-paper']) variables[key] = colors.getPropertyValue(key)
      setPlacement({ ...variables, left: box.left + 16, width: box.width - 32, top, height: 'auto', maxHeight: height } as CSSProperties)
    }
    position(); window.addEventListener('resize', position)
    return () => window.removeEventListener('resize', position)
  }, [open])
  useLayoutEffect(() => { if (scroll.current) scroll.current.scrollTop = selected ? 0 : savedScroll.current }, [selected, open])
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => { const target = event.target as Node; if (!button.current?.contains(target) && !panel.current?.contains(target)) setOpen(false) }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { if (selected) setSelected(null); else { setOpen(false); button.current?.focus() } } }
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open, selected])
  function close() { setOpen(false); setSelected(null); savedScroll.current = 0 }
  return <>
    <button ref={button} type="button" className="autumn-summary-tile flex-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-sm text-center expandable-expense-tile preview-detached-tile" data-expense-summary data-open={open} aria-expanded={open} aria-controls={panelId}
      aria-label={`${t('monthExpense')} ${formatCurrency(amount, currency)} ${total.text}、${t('expenseComparisonAria')}`} onClick={() => { if (open) close(); else setOpen(true) }}>
      <span className="expense-title-line"><span className="text-label-caps font-sans text-on-surface-variant uppercase">{t('monthExpense')}</span><span className="expense-total-change" data-tone={total.tone}>{total.text}</span></span>
      <span className="font-serif text-stat-figure font-semibold text-primary expense-summary-amount">{formatCurrency(amount, currency)}</span><i className="expense-disclosure" aria-hidden="true" />
    </button>
    {open && placement && createPortal(<div className="comparison-summary-host expense-panel-portal" style={placement}>
      <div ref={panel} id={panelId} className="expense-category-comparison detached-expense-panel" data-expense-details data-open="true" data-view={selected ? 'entries' : 'categories'} role="region" aria-label={t('expenseComparisonAria')}>
        <header className="expense-panel-heading">
          {selected ? <><button type="button" className="expense-return" data-return-categories onClick={() => setSelected(null)} aria-label={ja ? 'すべてのカテゴリに戻る' : '返回全部分类'}>‹ <span>{ja ? 'カテゴリ' : '分类'}</span></button><span className="expense-panel-category">{chosen ? catLabel(chosen, lang) : selected}</span><strong className="expense-panel-total">{formatCurrency(details.reduce((sum, e) => sum + e.amount, 0), currency)}</strong></>
            : <span className="expense-panel-title">{ja ? 'カテゴリ別' : '分类支出'}</span>}
          <button type="button" className="expense-panel-close" aria-label={selected ? (ja ? '明細を閉じてカテゴリに戻る' : '关闭明细并返回分类') : t('closeAria')} onClick={() => selected ? setSelected(null) : close()}>×</button>
        </header>
        <div className="expense-panel-scroll" ref={scroll}>
          {selected ? <div className="expense-records">{[...groups].map(([date, records]) => <section className="expense-record-day" key={date}>
            <div className="expense-record-date">{date}</div>
            {records.map(entry => <article className="expense-record" data-preview-entry key={entry.id}>
              <div className="expense-record-line"><span>{chosen ? catLabel(chosen, lang) : selected}</span><strong>{formatCurrency(entry.amount, currency)}</strong></div>
              <div className="expense-record-note">{entry.note || (ja ? '現金' : '现金')}</div>
            </article>)}
          </section>)}</div> : rows.map(row => {
            const category = categories.find(item => item.code === row.code), value = change(row.current, row.previous)
            return <button type="button" key={row.code} className="expense-change-row" data-category={row.code} onClick={() => { savedScroll.current = scroll.current?.scrollTop ?? 0; setSelected(row.code) }}>
              <span className="expense-change-category"><i aria-hidden="true" style={{ background: category?.color ?? 'var(--expand-accent)' }} />{category ? catLabel(category, lang) : row.code}</span>
              <span className="expense-change-amount">{formatCurrency(row.current, currency)}</span><span data-tone={value.tone} className="expense-change-value">{value.text}</span>
            </button>
          })}
        </div>
      </div>
    </div>, document.body)}
  </>
}
