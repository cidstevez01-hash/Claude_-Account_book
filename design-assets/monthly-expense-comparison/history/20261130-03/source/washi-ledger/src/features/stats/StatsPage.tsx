import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AppLayout } from '../../design-system/components/AppLayout'
import { useAppNavigate } from '../../hooks/useAppNavigate'
import { ConfirmDialog } from '../../design-system/components/ConfirmDialog'
import { CatalogLoadState } from '../../design-system/components/CatalogLoadState'
import { MainActionFab } from '../../design-system/components/MainActionFab'
import { MonthNavBar } from './MonthNavBar'
import { TrendControls } from './TrendControls'
import { TrendLegend } from './TrendLegend'
import { ExpandableExpenseSummary } from './ExpandableExpenseSummary'
import { PointsDonutCard } from './PointsDonutCard'
import { CategoryDetailSheet, type CategoryDetailHeader } from './CategoryDetailSheet'
import { TrendBarChart } from '../../design-system/components/TrendBarChart'
import { useAuth } from '../auth/useAuth'
import { useCatalog } from '../../hooks/useCatalog'
import { useEntries } from '../../hooks/useEntries'
import { useSettings } from '../../hooks/useSettings'
import { useDisplayRates } from '../../hooks/useDisplayRates'
import {
  summarizeMonth,
  pointsBreakdownByPaymentMethod,
  dailyTrendBuckets,
  monthlyTrendBuckets,
  dailyPointsTrendBuckets,
  monthlyPointsTrendBuckets,
  aggregateTrendSegments,
  hasEntriesInMonth,
} from '../../data/summary'
import { toDisplayEntries, formatCurrency, symbolFor } from '../../data/currencyDisplay'
import { deleteEntry } from '../../data/catalog'
import { useI18n } from '../../lib/i18n'
import { catLabel } from '../../lib/catalogLabel'
import { APP_ICONS } from '../../lib/appIcons'
import { setAddEntryOrigin } from '../../lib/addEntryOrigin'
import { consumeStatsNeedsRefresh } from '../../lib/statsRefreshSignal'
import { consumeDetailSheetReturnMemory, setDetailSheetReturnMemory } from '../../lib/detailSheetReturnMemory'
import type { CategoryListPosition } from '../../lib/detailSheetReturnMemory'
import type { EntryType } from '../../types'

type StatsTab = 'cashflow' | 'points'
type TrendDim = 'day' | 'month'

interface CategoryReturnContext {
  catCode: string | null
  year: number
  month: number
  trendDim: TrendDim
  trendType: EntryType
  selectedTrendIdx: number | null
  mainScrollTop: number
}

function stepMonth(year: number, month: number, delta: number): [number, number] {
  let y = year
  let m = month + delta
  while (m < 1) {
    m += 12
    y--
  }
  while (m > 12) {
    m -= 12
    y++
  }
  return [y, m]
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** 统计页——顶部收支/积分胶囊切换照design-assets-v2/_38/_39/_41做，但内部数据维度
 * 照旧仓库index.html的真实Stats页逻辑来(而不是Stitch设计稿里"Shopping Rewards"那种
 * 数据库里根本没有的虚构分类)：收支栏是分类内訳+按日/按月趋势柱状图，积分栏是按
 * 支付方式内訳+积分推移柱状图。
 *
 * 趋势图下方图例的两种状态照旧App的showTrendPointInfo/showPointsTrendDetail搬：
 * 默认显示可见范围内的聚合图例(点一行钻取该分类的CategoryDetailSheet明细)；点了
 * 某根柱子之后，切换成那一根柱子自己的分类拆分(替换掉聚合图例，不是新开弹窗)。
 * 积分推移图没有"默认聚合图例"这个状态(旧App本来就没有，只有点开才显示明细)。
 *
 * R-57：收支、积分和分类明细统一跟随页顶 monthAnchor，图内只保留统计维度切换。
 *
 * 跟旧App的差距(留着，以后再补)：趋势图纵轴刻度这次是按整段可见范围的最大值算死的，
 * 不会跟着横向滚动视口实时重新适配；跨月份的"累计残高"自定义区间选择器，donut这边
 * 仍简化成单月导航
 */
export function StatsPage() {
  const { t, lang } = useI18n()
  const navigate = useAppNavigate()
  const { user } = useAuth()
  const { catalog, loading: catalogLoading, reload: reloadCatalog } = useCatalog()
  const { entries, reload, removeLocal } = useEntries(user?.id ?? null)
  const { settings } = useSettings()
  const rates = useDisplayRates(settings.currency)
  const mainRef = useRef<HTMLElement>(null)
  const pendingMainScroll = useRef<number | null>(null)

  const [tab, setTab] = useState<StatsTab>('cashflow')
  const [monthAnchor, setMonthAnchor] = useState(() => new Date())
  const monthLabel = `${monthAnchor.getFullYear()}年${monthAnchor.getMonth() + 1}月`
  const shiftMonth = (delta: number) => {
    setSelectedTrendIdx(null)
    setSelectedPointsTrendIdx(null)
    setMonthAnchor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1))
  }

  const categories = useMemo(
    () => [...(catalog?.expenseCategories ?? []), ...(catalog?.incomeCategories ?? [])],
    [catalog]
  )
  const paymentMethods = catalog?.paymentMethods ?? []
  const tags = useMemo(() => [...(catalog?.expenseTags ?? []), ...(catalog?.incomeTags ?? [])], [catalog])
  // 每条记录按settings.currency统一换算后再参与求和/趋势图计算(见data/currencyDisplay.ts)；
  // 积分不是货币，pointsBreakdownByPaymentMethod/积分推移图继续吃原始entries，不用换算
  const displayEntries = useMemo(
    () => toDisplayEntries(entries, settings.currency, rates),
    [entries, settings.currency, rates]
  )

  const summary = summarizeMonth(displayEntries, monthAnchor)
  const pointsShares = pointsBreakdownByPaymentMethod(entries, paymentMethods, monthAnchor, lang)

  const trendYear = monthAnchor.getFullYear()
  const trendMonth = monthAnchor.getMonth() + 1

  // 图表只各自维护维度和选中柱，年月统一由页顶月份派生。
  const [trendDim, setTrendDim] = useState<TrendDim>('day')
  const [trendType, setTrendType] = useState<EntryType>('expense')
  const [selectedTrendIdx, setSelectedTrendIdx] = useState<number | null>(null)
  const trendBuckets =
    trendDim === 'day'
      ? dailyTrendBuckets(displayEntries, categories, trendType, trendYear, trendMonth, lang)
      : monthlyTrendBuckets(displayEntries, categories, trendType, trendYear, lang)
  const trendPeriodLabel = trendDim === 'day' ? monthLabel : `${trendYear}年`
  const trendAggregate = useMemo(() => aggregateTrendSegments(trendBuckets), [trendBuckets])

  function changeTrendDim(dim: TrendDim) {
    setTrendDim(dim)
    setSelectedTrendIdx(null)
  }
  function changeTrendType(type: EntryType) {
    setTrendType(type)
    setSelectedTrendIdx(null)
  }
  const [pointsTrendDim, setPointsTrendDim] = useState<TrendDim>('day')
  const [selectedPointsTrendIdx, setSelectedPointsTrendIdx] = useState<number | null>(null)
  const pointsTrendBuckets =
    pointsTrendDim === 'day'
      ? dailyPointsTrendBuckets(entries, categories, trendYear, trendMonth, lang)
      : monthlyPointsTrendBuckets(entries, categories, trendYear, lang)

  function changePointsTrendDim(dim: TrendDim) {
    setPointsTrendDim(dim)
    setSelectedPointsTrendIdx(null)
  }
  // 保留页顶导航在相邻月份没有记录时禁用箭头的既有规则。
  const [monthAnchorPrevY, monthAnchorPrevM] = stepMonth(monthAnchor.getFullYear(), monthAnchor.getMonth() + 1, -1)
  const [monthAnchorNextY, monthAnchorNextM] = stepMonth(monthAnchor.getFullYear(), monthAnchor.getMonth() + 1, 1)
  const monthAnchorDisablePrev = !hasEntriesInMonth(entries, monthAnchorPrevY, monthAnchorPrevM)
  const monthAnchorDisableNext = !hasEntriesInMonth(entries, monthAnchorNextY, monthAnchorNextM)

  // 点收支趋势图的聚合图例一行——钻取那个分类在当前趋势图可见范围(按日=当月，按月=当年)内的明细
  const [detailCatCode, setDetailCatCode] = useState<string | null>(null)
  // Editing must return to the same category, period, dimension and page position.
  const [categoryDetailInitialEntryId, setCategoryDetailInitialEntryId] = useState<string | null>(null)
  const [categoryDetailInitialPosition, setCategoryDetailInitialPosition] = useState<CategoryListPosition | null>(null)
  useEffect(() => {
    const m = consumeDetailSheetReturnMemory('stats-category')
    if (!m) return
    const context = m.categorySelection as CategoryReturnContext | string | undefined
    if (context && typeof context !== 'string') {
      setDetailCatCode(context.catCode)
      setMonthAnchor(new Date(context.year, context.month - 1, 1))
      setTrendDim(context.trendDim)
      setTrendType(context.trendType)
      setSelectedTrendIdx(context.selectedTrendIdx)
      pendingMainScroll.current = context.mainScrollTop
    } else setDetailCatCode(context ?? null)
    setCategoryDetailInitialEntryId(m.entryId)
    setCategoryDetailInitialPosition(m.categoryListPosition ?? null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useLayoutEffect(() => {
    const main = mainRef.current, top = pendingMainScroll.current
    if (!main || top == null || !catalog) return
    main.scrollTop = top
    if (main.scrollTop >= Math.min(top, main.scrollHeight - main.clientHeight) && displayEntries.length) pendingMainScroll.current = null
  }, [catalog, displayEntries, monthAnchor, trendDim])
  function categoryReturnContext(): CategoryReturnContext {
    return { catCode: detailCatCode, year: trendYear, month: trendMonth, trendDim, trendType, selectedTrendIdx, mainScrollTop: mainRef.current?.scrollTop ?? 0 }
  }
  const detailCategory = categories.find((c) => c.code === detailCatCode) ?? null
  const detailHeader: CategoryDetailHeader | null = detailCategory
    ? { icon: detailCategory.icon, color: detailCategory.color, label: catLabel(detailCategory, lang) }
    : null
  const detailRangePrefix = trendDim === 'day' ? `${trendYear}-${pad2(trendMonth)}` : `${trendYear}`
  const detailEntries = detailCatCode
    ? displayEntries.filter((e) => e.catCode === detailCatCode && e.type === trendType && e.date.startsWith(detailRangePrefix))
    : []

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const deletingRef = useRef(false)
  async function confirmDelete() {
    if (!user || !pendingDeleteId || deletingRef.current) return
    deletingRef.current = true
    try {
      await deleteEntry(pendingDeleteId, user.id)
      removeLocal(pendingDeleteId)
      setPendingDeleteId(null)
      reload()
    } finally {
      deletingRef.current = false
    }
  }

  // R-17：下拉刷新——重新拉一次账目记录+分类/支付方式目录，两个互不依赖并行拉
  async function handleRefresh() {
    await Promise.all([reload(), reloadCatalog()])
  }

  // R-42："+"和编辑/复制入口统计页也开放了，保存成功跳回来要"同时刷新页面"(用户
  // 原话)——统计页是图表汇总，不像仪表盘/明细页能具体定位到某一行，只需要强制
  // 重新拉一次数据重新算汇总。挂载时consume一次信号，只有真的是从/add保存回来
  // 才会触发，不是每次进统计页都刷新
  useEffect(() => {
    if (consumeStatsNeedsRefresh()) handleRefresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function goToAdd(path: string) {
    setAddEntryOrigin('stats')
    navigate(path)
  }

  return (
    <AppLayout
      mainRef={mainRef}
      title={t('tabStats')}
      onRefresh={handleRefresh}
      hideRateFab
      floatingContent={
        <MainActionFab
          icon={APP_ICONS.addTransaction}
          ariaLabel={t('addTitle')}
          onPrimaryActivate={() => goToAdd('/add')}
          actions={[
            { key: 'rate', icon: 'currency_exchange', ariaLabel: t('rateShortcutAria'), onActivate: () => navigate('/rate') },
            { key: 'calendar', icon: APP_ICONS.calendar, ariaLabel: t('historyCalendarEntryAria'), onActivate: () => navigate('/calendar') },
          ]}
        />
      }
    >
      <div className="px-md pt-md mb-md">
        <div className="w-full bg-surface-container rounded-full p-1 flex relative border-[1.5px] border-dashed border-outline-variant/50">
          <div
            className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-primary-container rounded-full transition-transform duration-200"
            style={{ transform: tab === 'points' ? 'translateX(calc(100% + 8px))' : 'translateX(0)' }}
          />
          <button
            type="button"
            onClick={() => setTab('cashflow')}
            className={`relative z-10 flex-1 py-2 text-center text-body-lg font-normal ${
              tab === 'cashflow' ? 'text-on-primary-container' : 'text-on-surface-variant'
            }`}
          >
            {t('statsTabMoney')}
          </button>
          <button
            type="button"
            onClick={() => setTab('points')}
            className={`relative z-10 flex-1 py-2 text-center text-body-lg font-normal ${
              tab === 'points' ? 'text-on-primary-container' : 'text-on-surface-variant'
            }`}
          >
            {t('statsTabPoints')}
          </button>
        </div>
      </div>

      {/* catalog未就绪前只挡数据区域，顶部tab胶囊(不依赖catalog)照常显示——原理同
          DashboardPage.tsx，见那边的注释 */}
      {!catalog ? (
        <CatalogLoadState loading={catalogLoading} onRetry={reloadCatalog} />
      ) : (
      <>
      <div className="mb-md">
        <MonthNavBar
          monthLabel={monthLabel}
          onPrevMonth={() => shiftMonth(-1)}
          onNextMonth={() => shiftMonth(1)}
          disablePrev={monthAnchorDisablePrev}
          disableNext={monthAnchorDisableNext}
        />
      </div>

      {tab === 'cashflow' ? (
        <>
          <div className="flex gap-sm px-md mb-lg comparison-summary-host">
            <div className="autumn-summary-tile flex-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-sm text-center">
              <p className="text-label-caps font-sans text-on-surface-variant uppercase">{t('monthIncome')}</p>
              <p className="font-serif text-stat-figure font-semibold text-secondary">{formatCurrency(summary.income, settings.currency)}</p>
            </div>
            <ExpandableExpenseSummary
              key={`${monthLabel}-${settings.currency}`}
              entries={displayEntries}
              categories={categories}
              paymentMethods={paymentMethods}
              month={monthAnchor}
              currency={settings.currency}
              amount={summary.expense}
            />
          </div>
          <section className="mx-md mb-lg bg-surface-container-lowest rounded-xl p-md border-[1.5px] border-dashed border-outline-variant papercut-shadow">
            <div className="flex items-center justify-between mb-sm">
              <h3 className="font-serif text-headline-md text-on-surface">{t('statsTrendTitle')}</h3>
              {/* B-XX：之前是裸<select>(bg-transparent border-none)，看起来就是纯文字，
                  看不出能点——改成跟下面TrendControls.tsx"日別/月別"同款分段胶囊样式，
                  同一张卡片内视觉语言统一，不用再设计一套新样式 */}
              <div className="flex gap-1 bg-surface-container-highest rounded-lg p-0.5">
                {(['expense', 'income'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => changeTrendType(key)}
                    className={`px-2.5 py-1 rounded text-tab-label font-sans ${
                      trendType === key ? 'bg-surface text-action-ink shadow-sm' : 'text-on-surface-variant'
                    }`}
                  >
                    {key === 'expense' ? t('typeExpense') : t('typeIncome')}
                  </button>
                ))}
              </div>
            </div>
            <TrendControls
              dim={trendDim}
              onDimChange={changeTrendDim}
            />
            <TrendBarChart
              buckets={trendBuckets}
              selectedIndex={selectedTrendIdx}
              onSelectBucket={(idx) => setSelectedTrendIdx(idx === selectedTrendIdx ? null : idx)}
            />
            <TrendLegend
              aggregate={trendAggregate}
              selectedBucket={selectedTrendIdx != null ? trendBuckets[selectedTrendIdx] : null}
              valuePrefix={symbolFor(settings.currency)}
              valueColorClass={trendType === 'expense' ? 'text-expense' : 'text-income'}
              onSelectCategory={(catCode) => setDetailCatCode(catCode)}
              resetKey={`${trendDim}-${trendType}-${trendPeriodLabel}`}
            />
          </section>
        </>
      ) : (
        <>
          <PointsDonutCard shares={pointsShares} resetKey={monthLabel} />

          <section className="mx-md mb-lg bg-surface-container-lowest rounded-xl p-md border-[1.5px] border-dashed border-outline-variant papercut-shadow">
            <h3 className="font-serif text-headline-md text-on-surface mb-sm">{t('pointsTrendTitle')}</h3>
            <TrendControls
              dim={pointsTrendDim}
              onDimChange={changePointsTrendDim}
            />
            <TrendBarChart
              buckets={pointsTrendBuckets}
              selectedIndex={selectedPointsTrendIdx}
              onSelectBucket={(idx) => setSelectedPointsTrendIdx(idx === selectedPointsTrendIdx ? null : idx)}
            />
            <TrendLegend
              aggregate={[]}
              selectedBucket={selectedPointsTrendIdx != null ? pointsTrendBuckets[selectedPointsTrendIdx] : null}
              valuePrefix="+"
            />
          </section>
        </>
      )}

      <CategoryDetailSheet
        allEntries={displayEntries}
        open={detailCatCode != null}
        header={detailHeader}
        categories={categories}
        paymentMethods={paymentMethods}
        tags={tags}
        monthLabel={trendPeriodLabel}
        entries={detailEntries}
        currency={settings.currency}
        onClose={() => setDetailCatCode(null)}
        onEdit={(entry, position) => {
          setDetailSheetReturnMemory('stats-category', entry.id, categoryReturnContext(), position)
          goToAdd(`/add?editId=${entry.id}`)
        }}
        onCopy={(entry, position) => {
          setDetailSheetReturnMemory('stats-category', entry.id, categoryReturnContext(), position)
          goToAdd(`/add?copyId=${entry.id}`)
        }}
        onDelete={(entry) => setPendingDeleteId(entry.id)}
        initialViewEntryId={categoryDetailInitialEntryId}
        initialListPosition={categoryDetailInitialPosition}
      />

      <ConfirmDialog
        open={pendingDeleteId != null}
        title={t('confirmDeleteTitle')}
        message={t('confirmDeleteMessage')}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
      </>
      )}
    </AppLayout>
  )
}
