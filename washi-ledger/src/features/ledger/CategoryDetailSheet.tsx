import { ThemeIcon } from '../../icons/Icon'
import { OverlayPortal } from '../../design-system/components/OverlayPortal'
import { useEffect, useRef, useState } from 'react'
import { groupByDay } from '../../data/summary'
import { formatCurrency } from '../../data/currencyDisplay'
import { EntryCard } from './EntryCard'
import { EntryDetailSheet } from './EntryDetailSheet'
import { dayLabel } from './dayLabel'
import { useI18n } from '../../lib/i18n'
import { useEntryHighlight } from '../../hooks/useEntryHighlight'
import { useEntryDetailSelection } from '../../hooks/useEntryDetailSelection'
import type { Category, Entry, PaymentMethod, Tag } from '../../types'

export interface CategoryDetailHeader {
  icon: string
  color: string
  label: string
}

interface CategoryDetailSheetProps {
  open: boolean
  /** 弹层标题图标/颜色/文字——分类维度传该分类的icon/color/catLabel()结果，标签维度
   * (#7的钻取分支)传标签对应的图标/配色/文字，两种维度是互斥的，同一时刻只会有一种 */
  header: CategoryDetailHeader | null
  /** 全量分类列表，用来给列表里每一条记录各自查它自己的分类图标/颜色——标签维度下
   * 一次钻取出来的记录可能横跨好几个不同分类(比如"外食"标签下有餐饮也有交通打车的
   * 记录)，不能像分类维度那样直接假设"列表里所有记录都是header这一个分类" */
  categories: Category[]
  paymentMethods: PaymentMethod[]
  tags: Tag[]
  /** 仪表盘顶部有真实的自定义日期区间输入框(DateRangeBar)，这里传的是当前选中的
   * 任意区间文案(formatDateRangeLabel的结果，不一定是整月)——跟统计页那份独立的
   * features/stats/CategoryDetailSheet.tsx语义不同(那边是真正的当月/趋势周期，
   * 没有区间输入框)，B-31之前误共用同一个组件、只传不同字符串糊弄过去，两边概念
   * 本来就不一样，拆成两个独立文件，不再共用 */
  rangeLabel: string
  entries: Entry[]
  /** Detail restoration must also find records moved to another category or date. */
  allEntries: Entry[]
  /** 顶部总额的显示币种——调用方应该已经用toDisplayEntries()把entries统一换算成
   * 这个币种了，这里只管格式化，不做换算 */
  currency?: string
  onClose: () => void
  onEdit: (entry: Entry) => void
  onCopy: (entry: Entry) => void
  onDelete: (entry: Entry) => void
  /** B-66：DashboardPage从detailSheetReturnMemory里恢复detailSelection重新张开这个
   * 弹层后，转发过来的"要重新打开哪条记录的详情弹层"——不在这个组件自己内部直接消费
   * memory，避免跟DashboardPage自己consume('dashboard-category')抢着读同一份数据，
   * 见detailSheetReturnMemory.ts的说明 */
  initialViewEntryId?: string | null
}

/** 分类/标签明细钻取——点仪表盘分类环状图的图例行，弹出该分类(或该标签，见#7)当月的
 * 明细列表，照design-assets-v2/_40(Category Detail)做，逻辑照旧仓库index.html的
 * openMonthDetail/renderMonthDetailList搬(该函数本来就同时支持catCode/tagCode两种
 * 筛选维度，不是只有分类)：标题+当月总额+按日分组的记录列表，从底部滑入的sheet而不是
 * 新开一个路由页面 */
export function CategoryDetailSheet({
  open,
  header,
  categories,
  paymentMethods,
  tags,
  rangeLabel,
  entries,
  allEntries,
  currency = 'CNY',
  onClose,
  onEdit,
  onCopy,
  onDelete,
  initialViewEntryId,
}: CategoryDetailSheetProps) {
  const { t } = useI18n()
  const [viewEntry, setViewEntry] = useEntryDetailSelection(allEntries)
  const { highlightedId, highlightEntry } = useEntryHighlight('cat-entry')

  // B-66→R-XX：initialViewEntryId由DashboardPage在恢复detailSelection、重新张开这个
  // 弹层时一并转发过来，这里再找到对应的entry打开嵌套的详情弹层。复制保存后转发
  // 过来的是新记录的id，这条记录要等真的同步回本地entries(进而被DashboardPage
  // 按分类/标签重新筛进这个entries prop)才查得到，不能只在initialViewEntryId这一次
  // 变化时查一次就放弃——用pendingViewIdRef存住、配合entries变化持续轮询直到查到，
  // 查到后清空ref，避免用户手动关掉详情弹层后entries又变化一次，被这个effect重新
  // 打开(找到同一个initialViewEntryId还在entries里，不清掉ref就会反复重开)
  const pendingViewIdRef = useRef<string | null>(null)
  useEffect(() => {
    pendingViewIdRef.current = initialViewEntryId ?? null
  }, [initialViewEntryId])
  useEffect(() => {
    const pendingId = pendingViewIdRef.current
    if (!pendingId) return
    const found = allEntries.find((e) => e.id === pendingId)
    if (found) {
      setViewEntry(found)
      pendingViewIdRef.current = null
    }
  }, [allEntries, setViewEntry])

  // 弹出/收起做平缓过渡——照旧仓库index.html真实的.sheet/.sheet.show搬：初始
  // transform:translateY(105%)，show时translateY(0)，0.3s cubic-bezier(.32,.72,0,1)。
  // 之前open变false就直接return null，没有退场动画，弹窗是"啪"一下消失/出现，
  // 这里改成open=false后还多停留300ms(退场动画时长)才真正卸载；header/entries
  // 这些内容父组件在关闭的同一刻就清空了，退场这300ms期间用一份快照兜底，不然
  // 动画播到一半内容突然变白屏
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const snapshotRef = useRef<{
    header: CategoryDetailHeader
    categories: Category[]
    paymentMethods: PaymentMethod[]
    tags: Tag[]
    rangeLabel: string
    entries: Entry[]
    currency: string
  } | null>(null)
  if (open && header) {
    snapshotRef.current = { header, categories, paymentMethods, tags, rangeLabel, entries, currency }
  }

  useEffect(() => {
    if (open) {
      setMounted(true)
      // 只用一层rAF不够可靠——"挂载成初始态"和"下一帧切到show"这两次状态更新
      // 可能被浏览器合并进同一次绘制(尤其是React 18+自动批处理下，第二次open
      // 之后基本每次都会撞上这个合并，只有第一次因为刚好隔了别的耗时操作才侥幸
      // 躲开)，一旦合并成同一帧，浏览器直接看到的是"两个状态里的后一个"，等于
      // 没有起点可过渡，弹窗变成瞬间跳出来，这正是"只有第一个图例平缓、其余都是
      // 一闪跳出"的真实原因。嵌套两层rAF，保证初始态(translateY(105%))先真的画
      // 到屏幕上一次，再翻到show，每次都稳定触发过渡
      let raf2 = 0
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true))
      })
      return () => {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
      }
    }
    setVisible(false)
    const timer = window.setTimeout(() => setMounted(false), 300)
    return () => window.clearTimeout(timer)
  }, [open])

  if (!mounted || !snapshotRef.current) return null
  const snap = snapshotRef.current

  const total = snap.entries.reduce((sum, e) => sum + e.amount, 0)
  const groups = groupByDay(snap.entries)

  return (
    <OverlayPortal><div data-category-detail-sheet="dashboard" className="category-detail-overlay fixed inset-0 z-[100] flex items-end justify-center">
      <div
        className="absolute inset-0 bg-inverse-surface/40 backdrop-blur-[2px] transition-opacity duration-300"
        style={{ opacity: visible ? 1 : 0 }}
        onClick={onClose}
      />
      <div
        className="relative z-10 w-full max-w-[480px] max-h-[85vh] bg-surface rounded-t-[24px] shadow-xl flex flex-col overflow-hidden transition-transform duration-300"
        style={{ transform: visible ? 'translateY(0)' : 'translateY(105%)', transitionTimingFunction: 'cubic-bezier(.32,.72,0,1)' }}
      >
        <header className="flex items-center justify-between px-md h-16 border-b-[1.5px] border-dashed border-outline-variant shrink-0">
          <div className="flex items-center gap-2">
            <ThemeIcon className="material-symbols-outlined" style={{ color: snap.header.color }} icon={snap.header.icon} />
            <h2 className="font-serif text-headline-md text-on-surface">{snap.header.label}</h2>
          </div>
          <button type="button" aria-label={t('closeAria')} onClick={onClose} className="w-8 h-8 flex items-center justify-center text-on-surface-variant">
            <ThemeIcon className="material-symbols-outlined" icon="close" />
          </button>
        </header>

        {/* B-65：同EntryDetailSheet，叠加env(safe-area-inset-bottom)避让Home Indicator */}
        <div
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-md py-md"
          style={{ paddingBottom: 'calc(var(--spacing-md) + env(safe-area-inset-bottom))' }}
        >
          <div className="flex flex-col items-center mb-md">
            <span className="text-label-caps font-sans text-on-surface-variant uppercase">
              {snap.rangeLabel}
            </span>
            <span className="font-serif text-headline-lg text-on-surface">{formatCurrency(total, snap.currency)}</span>
          </div>
          <div className="w-full border-t border-outline-variant mb-md" />

          {groups.length === 0 ? (
            <p className="text-center text-body-md text-on-surface-variant py-8">{t('historyNoResults')}</p>
          ) : (
            groups.map((group) => {
              // 每日净额——用户明确要求过：这里的金额不是"当天全部记录"的总额，是
              // "已经按图例点的这个分类/标签筛选过"的明细里，按天再算一次净额，
              // 算法照HistoryEntryList.tsx同款(group.entries本来就是筛选后的结果，
              // 不用额外再筛一次)：收入加、支出减，正数绿色带+、负数红色带-
              const dayNet = group.entries.reduce((acc, e) => acc + (e.type === 'income' ? e.amount : -e.amount), 0)
              return (
              <div key={group.date} className="mb-3">
                {/* R-32续：mb-1→mb-4，跟EntryCard自己.entry-card的mb-2→mb-4是同一次改动，
                    给レシート角标(最多探出卡片顶部16px)留够空间，不然当天第一条记录
                    如果带角标，会跟这行虚线底边撞在一起 */}
                <div className="flex justify-between items-end border-b-[1.5px] border-dashed border-outline-variant mb-4 pb-1">
                  <span className="inline-block bg-surface-variant text-on-surface-variant text-[10px] font-sans px-2 py-1 rounded-md">
                    {dayLabel(group.date, t)}
                  </span>
                  <span
                    className="font-serif text-stat-figure font-semibold"
                    style={{ color: dayNet >= 0 ? 'var(--color-secondary)' : 'var(--color-primary)' }}
                  >
                    {dayNet >= 0 ? '+' : '-'}
                    {formatCurrency(Math.abs(dayNet), snap.currency)}
                  </span>
                </div>
                {group.entries.map((entry) => (
                  <EntryCard
                    key={entry.id}
                    id={`cat-entry-${entry.id}`}
                    highlighted={highlightedId === entry.id}
                    entry={entry}
                    category={snap.categories.find((c) => c.code === entry.catCode)}
                    paymentMethod={snap.paymentMethods.find((p) => p.code === entry.paymentMethod)}
                    onOpenDetail={setViewEntry}
                  />
                ))}
              </div>
              )
            })
          )}
        </div>
      </div>
      <EntryDetailSheet
        open={!!viewEntry}
        entry={viewEntry}
        category={viewEntry ? snap.categories.find((c) => c.code === viewEntry.catCode) : undefined}
        paymentMethod={viewEntry ? snap.paymentMethods.find((p) => p.code === viewEntry.paymentMethod) : undefined}
        tag={viewEntry ? snap.tags.find((tg) => tg.code === viewEntry.tagCode) : undefined}
        onClose={() => {
          if (viewEntry) highlightEntry(viewEntry.id)
          setViewEntry(null)
        }}
        onEdit={onEdit}
        onCopy={onCopy}
        onDelete={onDelete}
      />
    </div></OverlayPortal>
  )
}
