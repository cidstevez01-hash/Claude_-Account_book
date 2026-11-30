import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { OverlayPortal } from '../../design-system/components/OverlayPortal'
import type { Category, Entry, PaymentMethod } from '../../types'
import { catLabel, payLabel, subLabel } from '../../lib/catalogLabel'
import { useI18n } from '../../lib/i18n'
import { formatCurrency } from '../../data/currencyDisplay'
import { expenseChange, monthlyExpenseComparison } from '../../data/expenseComparison'
import './ExpandableExpenseSummary.css'

interface Props { entries: Entry[]; categories: Category[]; paymentMethods: PaymentMethod[]; month: Date; currency: string; amount: number }
interface Placement { style: CSSProperties; width: number; offset: number; tileHeight: number; tileWidth: number }
// Approved B: connected pearl border, neutral black shadow and one-panel record browsing.
export function ExpandableExpenseSummary({ entries, categories, paymentMethods, month, currency, amount }: Props) {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false), [selected, setSelected] = useState<string | null>(null)
  const [closing, setClosing] = useState(false)
  const [placement, setPlacement] = useState<Placement | null>(null), [height, setHeight] = useState(0)
  const button = useRef<HTMLButtonElement>(null), surface = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null), savedScroll = useRef(0)
  const restoreFocus = useRef(false)
  const closingRef = useRef(false)
  const panelId = useId()
  const edgeId = panelId.replace(/[^a-zA-Z0-9_-]/g, '')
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
  const close = useCallback((focus = true) => { if (closingRef.current) return; closingRef.current = true; restoreFocus.current = focus; setClosing(true) }, [])
  useLayoutEffect(() => {
    if (!open || !button.current) return
    const position = () => {
      const tile = button.current!, host = tile.parentElement!, box = host.getBoundingClientRect(), anchor = tile.getBoundingClientRect()
      const viewport = window.visualViewport?.height ?? window.innerHeight
      const navTop = document.querySelector('.bottom-nav-shell')?.getBoundingClientRect().top ?? viewport - 16
      const colors = getComputedStyle(host), variables: Record<string, string> = {}
      for (const key of ['--expand-accent', '--expand-up', '--expand-down', '--expand-paper']) variables[key] = colors.getPropertyValue(key)
      const maxHeight = Math.max(100, Math.min(viewport * .6, 420, navTop - anchor.bottom - 12))
      setPlacement({ width: box.width - 32, offset: anchor.left - box.left - 16, tileHeight: anchor.height, tileWidth: anchor.width,
        style: { ...variables, left: box.left + 16, width: box.width - 32, top: anchor.top,
          '--expense-tile-height': `${anchor.height - 1}px`, '--expense-tile-left': `${anchor.left - box.left - 16}px`, '--expense-tile-width': `${anchor.width}px`, '--expense-panel-max': `${maxHeight}px` } as CSSProperties })
    }
    const ancestorScroll = (event: Event) => { if (!(event.target instanceof Node) || !surface.current?.contains(event.target)) close(false) }
    position(); window.addEventListener('resize', position); window.addEventListener('scroll', ancestorScroll, true); window.visualViewport?.addEventListener('resize', position)
    return () => { window.removeEventListener('resize', position); window.removeEventListener('scroll', ancestorScroll, true); window.visualViewport?.removeEventListener('resize', position) }
  }, [open, close])
  useLayoutEffect(() => {
    const el = surface.current
    if (!open || !el) return
    const measure = () => setHeight(el.getBoundingClientRect().height)
    measure(); const observer = new ResizeObserver(measure); observer.observe(el)
    return () => observer.disconnect()
  }, [open, placement, selected])
  useLayoutEffect(() => { if (scroll.current) scroll.current.scrollTop = selected ? 0 : savedScroll.current }, [selected, open])
  useLayoutEffect(() => { if (!open && restoreFocus.current) { button.current?.focus(); restoreFocus.current = false } }, [open])
  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(() => { setOpen(false); setClosing(false); closingRef.current = false; setSelected(null); savedScroll.current = 0 }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160)
    return () => window.clearTimeout(timer)
  }, [closing])
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => { const target = event.target as Node; if (!button.current?.contains(target) && !surface.current?.contains(target)) close(false) }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { if (selected) setSelected(null); else close() } }
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open, selected, close])
  function summary() { return <><span className="expense-title-line"><span className="text-label-caps font-sans text-on-surface-variant uppercase">{t('monthExpense')}</span><span className="expense-total-change" data-tone={total.tone}>{total.text}</span></span><span className="font-serif text-stat-figure font-semibold text-primary expense-summary-amount">{formatCurrency(amount, currency)}</span><i className="expense-disclosure" aria-hidden="true" /></> }
  const summaryLabel = `${t('monthExpense')} ${formatCurrency(amount, currency)} ${total.text}、${t('expenseComparisonAria')}`
  const radius = 12, join = (placement?.tileHeight ?? 0) - 1, width = placement?.width ?? 0, left = placement?.offset ?? 0
  const outline = placement && height > join + radius ? `M ${left} ${radius} Q ${left} 0 ${left + radius} 0 H ${width-radius} Q ${width} 0 ${width} ${radius} V ${height-radius} Q ${width} ${height} ${width-radius} ${height} H ${radius} Q 0 ${height} 0 ${height-radius} V ${join+radius} Q 0 ${join} ${radius} ${join} H ${left} Z` : ''
  return <>
    <button ref={button} type="button" className="autumn-summary-tile flex-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-sm text-center expandable-expense-tile" data-expense-summary data-open={open} aria-expanded={open} aria-controls={panelId}
      style={open && placement ? { visibility: 'hidden' } : undefined} aria-label={summaryLabel} onClick={() => { if (open) close(); else setOpen(true) }}>{summary()}</button>
    {open && placement && <OverlayPortal><div ref={surface} className="comparison-summary-host connected-expense-portal" style={placement.style} data-connected-expense-surface data-border-style="pearl" data-phase={closing ? 'closing' : 'open'} inert={closing}>
      <svg className="connected-expense-shadow" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <defs><linearGradient id={edgeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--edge-pearl-1)" /><stop offset="32%" stopColor="var(--edge-pearl-2)" />
          <stop offset="67%" stopColor="var(--edge-pearl-3)" /><stop offset="100%" stopColor="var(--edge-pearl-4)" />
        </linearGradient></defs>
        <path className="connected-paper-face" d={outline} fill="var(--expand-paper)" stroke="var(--edge-base)" strokeWidth="1.2" />
        <path className="edge-pearl" d={outline} fill="none" stroke={`url(#${edgeId})`} strokeWidth="1.9" />
      </svg>
      <button type="button" className="autumn-summary-tile expandable-expense-tile p-sm text-center connected-expense-summary" data-open="true" aria-expanded="true" aria-controls={panelId} aria-label={summaryLabel} onClick={() => close()}>{summary()}</button>
      <div ref={panel} id={panelId} className="expense-category-comparison connected-expense-panel" data-expense-details data-open="true" data-view={selected ? 'entries' : 'categories'} role="region" aria-label={t('expenseComparisonAria')}>
        {selected && <header className="expense-panel-heading">
          <button type="button" className="expense-return" data-return-categories onClick={() => setSelected(null)} aria-label={t('expenseComparisonBackAria')}>‹ <span>{t('expenseComparisonBack')}</span></button>
          <span className="expense-panel-category">{chosen ? catLabel(chosen, lang) : selected}</span><strong className="expense-panel-total">{formatCurrency(details.reduce((sum, e) => sum + e.amount, 0), currency)}</strong>
          <button type="button" className="expense-panel-close" aria-label={t('expenseComparisonCloseDetail')} onClick={() => setSelected(null)}>×</button>
        </header>}
        <div key={selected ?? 'categories'} className="expense-panel-scroll" ref={scroll}>
          {selected ? <div className="expense-records">{groups.size === 0 && <p className="expense-change-empty">{t('historyNoResults')}</p>}{[...groups].map(([date, records]) => <section className="expense-record-day" key={date}>
            <div className="expense-record-date">{date}</div>
            {records.map(entry => <article className="expense-record" data-expense-entry key={entry.id}>
              <div className="expense-record-line"><span>{chosen ? catLabel(chosen, lang) : selected}{chosen?.subs.find(sub => sub.code === entry.subCode) ? ` · ${subLabel(chosen.subs.find(sub => sub.code === entry.subCode), lang)}` : ''}</span><strong>{formatCurrency(entry.amount, currency)}</strong></div>
              <div className="expense-record-note">{entry.note?.trim() || payLabel(paymentMethods.find(method => method.code === entry.paymentMethod), lang) || '—'}</div>
            </article>)}
          </section>)}</div> : rows.map(row => {
            const category = categories.find(item => item.code === row.code), value = change(row.current, row.previous)
            return <button type="button" key={row.code} className="expense-change-row" data-category={row.code} onClick={() => { savedScroll.current = scroll.current?.scrollTop ?? 0; setSelected(row.code) }}>
              <span className="expense-change-category"><i aria-hidden="true" style={{ background: category?.color ?? 'var(--expand-accent)' }} />{category ? catLabel(category, lang) : row.code}</span>
              <span className="expense-change-amount">{formatCurrency(row.current, currency)}</span><span data-tone={value.tone} className="expense-change-value">{value.text}</span>
            </button>
          })}
          {!selected && rows.length === 0 && <span className="expense-change-empty">—</span>}
        </div>
      </div>
    </div></OverlayPortal>}
  </>
}
