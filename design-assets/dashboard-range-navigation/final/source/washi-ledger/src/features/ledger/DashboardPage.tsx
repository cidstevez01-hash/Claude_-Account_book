import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AppLayout } from '../../design-system/components/AppLayout'
import { useAppNavigate } from '../../hooks/useAppNavigate'
import { ConfirmDialog } from '../../design-system/components/ConfirmDialog'
import { CatalogLoadState } from '../../design-system/components/CatalogLoadState'
import { DateRangeBar } from '../../design-system/components/DateRangeBar'
import { MainActionFab } from '../../design-system/components/MainActionFab'
import { BalanceCard } from './BalanceCard'
import { CategoryDonutCard, type TagGroupSelection } from './CategoryDonutCard'
import { CategoryDetailSheet, type CategoryDetailHeader } from './CategoryDetailSheet'
import { RecentEntriesList } from './RecentEntriesList'
import { useAuth } from '../auth/useAuth'
import { useCatalog } from '../../hooks/useCatalog'
import { useEntries } from '../../hooks/useEntries'
import { useRecurringRules } from '../../hooks/useRecurringRules'
import { useJpHolidays } from '../../hooks/useJpHolidays'
import { useSettings } from '../../hooks/useSettings'
import { useDisplayRates } from '../../hooks/useDisplayRates'
import { summarizeRange, categoryBreakdownRange, TAG_MATCHED_COLOR, TAG_OTHER_COLOR } from '../../data/summary'
import { toDisplayEntries } from '../../data/currencyDisplay'
import { deleteEntry, insertGeneratedEntriesIgnoringDuplicates } from '../../data/catalog'
import { logModule } from '../../lib/appLog'
import { logRecurringCheck, logRecurringEntryGenerated, logRecurringEntrySkipped } from '../../lib/recurringGenerationLog'
import { computeRecurringEntriesToGenerate } from '../../lib/recurringGeneration'
import { useI18n } from '../../lib/i18n'
import { catLabel } from '../../lib/catalogLabel'
import { APP_ICONS } from '../../lib/appIcons'
import { formatDateRangeLabel } from '../../lib/date'
import { consumeDashboardReturnMemory, saveDashboardScrollTop, saveDashboardSearch } from '../../lib/dashboardFocusMemory'
import { setAddEntryOrigin } from '../../lib/addEntryOrigin'
import { consumeDetailSheetReturnMemory, setDetailSheetReturnMemory } from '../../lib/detailSheetReturnMemory'
import type { CategoryListPosition } from '../../lib/detailSheetReturnMemory'
import { useDashboardRange } from '../../hooks/useDashboardRange'
import { useDashboardRangeSwipe } from '../../hooks/useDashboardRangeSwipe'
import type { RangeDirection } from '../../lib/dashboardRange'
import type { EntryType } from '../../types'

/** 分类明细钻取(#7扩展)——照旧App openMonthDetail(filter, monthKey)真实逻辑，filter
 * 本来就同时支持{catCode,type}和{tagCode,tagExclude,tagLabelText,type}两种维度，
 * 不是只有分类；标签维度下"点匹配的组"和"点其他那组"都要能钻取，不能禁用 */
type DetailSelection =
  | { kind: 'category'; catCode: string; type: EntryType }
  | { kind: 'tag'; tagCode: string; tagExclude: boolean; tagLabelText: string; type: EntryType }

export function DashboardPage() {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const { catalog, loading: catalogLoading, reload: reloadCatalog } = useCatalog()
  const { entries, reload, removeLocal } = useEntries(user?.id ?? null)
  const { rules: recurringRules } = useRecurringRules(user?.id ?? null)
  const jpHolidays = useJpHolidays()
  const { settings } = useSettings()
  const rates = useDisplayRates(settings.currency)
  const navigate = useAppNavigate()

  // Automatic current month is distinct from a fixed, persisted browsing window.
  const { startDate, endDate, mode: rangeMode, chooseRange, shiftRange } = useDashboardRange()
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  // R-22：最近记录搜索框——状态放在这里(不是RecentEntriesList自己的useState)，
  // 原因见dashboardFocusMemory.ts顶部注释：goToAdd()跳转前要能读到当前搜索词
  // 存进memory，返回时才能复原，不然每次去/add再回来这个状态就丢了
  const [search, setSearch] = useState('')
  // 进新建/编辑/复制页面前先记一下仪表盘当时的滚动位置+搜索词+要不要定位到具体
  // 某条记录，见lib/dashboardFocusMemory.ts的说明。点"返回"(取消，没保存)回来时
  // 没有具体记录可定位，就退回到进入前的滚动位置+搜索词；真的保存了才用更精确的
  // "定位/高亮那条记录"(用户确认过：搜索词始终保留，哪怕保存出来的记录被搜索词
  // 过滤掉、定位不到，也不自动清空搜索——方案B)
  const [focusEntryId, setFocusEntryId] = useState<string | null>(null)
  const pendingFocusIdRef = useRef<string | null>(null)
  const memoryConsumedRef = useRef(false)
  useLayoutEffect(() => {
    if (memoryConsumedRef.current || !catalog) return
    memoryConsumedRef.current = true
    const mem = consumeDashboardReturnMemory()
    if (!mem) return
    // 进新建/复制/编辑页面前，goToAdd()本来就无条件先记了一次scrollTop(不管
    // 最后是保存还是取消)；focusEntryId是保存成功后才额外补记的，两者会一起
    // 出现在同一份mem里。之前focusEntryId分支直接return，页面在等新记录从
    // 网络同步回来的这段时间里滚动位置停在初始值(=顶部)，看起来像"先跳到
    // 顶部再跳到定位位置"；这里先用scrollTop把页面立刻摆回大致原位，
    // 不留可见的顶部空档，下面依赖entries的effect再去精确定位/高亮
    if (mem.search != null) setSearch(mem.search)
    if (mem.scrollTop != null) {
      const el = mainRef.current
      if (el) {
        const targetTop = mem.scrollTop
        // 同HistoryPage.tsx那个坑：entries比catalog晚就绪时内容还没撑起来，
        // scrollTop会被浏览器夹回0，用rAF重试几帧
        let attempts = 0
        const tryRestore = () => {
          el.scrollTop = targetTop
          attempts++
          if (el.scrollTop < targetTop && attempts < 10) requestAnimationFrame(tryRestore)
        }
        tryRestore()
      }
    }
    if (mem.focusEntryId) {
      // 交给下面那个依赖entries的effect去等——新建/复制出来的是一条全新id，
      // 要等它真的从服务端同步回本地entries数组才可能出现在DOM里，不能只靠
      // 几帧rAF硬等(网络请求通常比几帧的时间长得多，这正是新建/复制定位一直
      // 不生效、只有编辑能生效的真实原因——编辑的id本来就在缓存里，新建/复制
      // 的id要等一轮真实网络往返)
      pendingFocusIdRef.current = mem.focusEntryId
    }
  }, [catalog])
  // entries真的包含目标记录后才去找DOM并高亮——不用固定帧数硬等，等多久取决于
  // 这条记录真正同步回来要多久
  useEffect(() => {
    const pendingId = pendingFocusIdRef.current
    if (!pendingId || !entries.some((e) => e.id === pendingId)) return
    pendingFocusIdRef.current = null
    requestAnimationFrame(() => {
      const el = document.getElementById(`entry-${pendingId}`)
      if (!el) return
      el.scrollIntoView({ block: 'center' })
      setFocusEntryId(pendingId)
      window.setTimeout(() => setFocusEntryId(null), 2000)
    })
  }, [entries])
  // 跳去新建/编辑/复制页面之前先记住当时的滚动位置——不管最后是保存还是取消
  // 返回，都可能用得到(取消返回直接退到这个位置；保存的话上面那个consume逻辑
  // 会优先用更精确的focusEntryId，这份scrollTop当个兜底不会互相打架)
  function goToAdd(path: string) {
    if (mainRef.current) saveDashboardScrollTop(mainRef.current.scrollTop)
    saveDashboardSearch(search)
    setAddEntryOrigin('dashboard')
    navigate(path)
  }
  // 点分类环状图图例钻取明细——照design-assets-v2/_40，逻辑照旧App openMonthDetail搬：
  // 记住点的是分类还是标签维度、具体是哪一个+当时环状图在看支出还是收入
  const [detailSelection, setDetailSelection] = useState<DetailSelection | null>(null)
  const slideDirection = useRef<RangeDirection | null>(null)
  const slideAnimation = useRef<Animation | null>(null)
  const { surfaceRef, handlers: rangeSwipe } = useDashboardRangeSwipe(direction => {
    slideDirection.current = direction
    shiftRange(direction)
  }, detailSelection != null || pendingDeleteId != null)
  useLayoutEffect(() => {
    const direction = slideDirection.current
    slideDirection.current = null
    if (!direction || !surfaceRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    slideAnimation.current?.cancel()
    slideAnimation.current = surfaceRef.current.animate([
      { transform: 'translateX(' + (direction === 'next' ? 10 : -10) + 'px)', opacity: .8 },
      { transform: 'translateX(0)', opacity: 1 },
    ], { duration: 160, easing: 'ease-out' })
    return () => { slideAnimation.current?.cancel() }
  }, [startDate, endDate, surfaceRef])
  // B-66：从CategoryDetailSheet里嵌套的详情弹层点编辑/复制跳去/add又点返回，要
  // 重新张开这个分类钻取弹层+里面那条记录的详情弹层。DashboardPage跳/add会整个
  // 卸载重挂载，detailSelection也丢了，回来后先从memory里恢复detailSelection
  // 重新张开CategoryDetailSheet，entryId转发给它的initialViewEntryId prop，
  // 由它自己挂载后的effect去打开嵌套的详情弹层(不在这里直接consume两次，避免
  // 和CategoryDetailSheet自己的逻辑抢着读同一份memory)
  const [categoryDetailInitialEntryId, setCategoryDetailInitialEntryId] = useState<string | null>(null)
  const [categoryDetailInitialPosition, setCategoryDetailInitialPosition] = useState<CategoryListPosition | null>(null)
  useEffect(() => {
    const m = consumeDetailSheetReturnMemory('dashboard-category')
    if (!m) return
    setDetailSelection((m.categorySelection as DetailSelection | undefined) ?? null)
    setCategoryDetailInitialEntryId(m.entryId)
    setCategoryDetailInitialPosition(m.categoryListPosition ?? null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const categories = useMemo(
    () => [...(catalog?.expenseCategories ?? []), ...(catalog?.incomeCategories ?? [])],
    [catalog]
  )
  const tags = useMemo(() => [...(catalog?.expenseTags ?? []), ...(catalog?.incomeTags ?? [])], [catalog])

  // R-44：固定收支规则——仪表盘是登录后最先落地的页面，照旧App init()在App启动时跑
  // ensureRecurringEntries()的时机，放在这里做一次性检查。只有categories/jpHolidays
  // 没加载好时computeRecurringEntriesToGenerate会对每条规则都判定"分类没找到"直接跳过
  // (见该函数说明)，返回空数组——这种情况下面不会标记"已经跑过"，等依赖数据
  // (entries/categories/jpHolidays)下一次变化时会自动再检查一次，不需要额外的加载
  // 完成信号；真的生成过东西才标记，避免重复推送
  const recurringGenDoneRef = useRef(false)
  useEffect(() => {
    if (!user || recurringGenDoneRef.current) return
    const toCreate = computeRecurringEntriesToGenerate(recurringRules, entries, categories, jpHolidays)
    if (recurringRules.length > 0) logRecurringCheck('首页', recurringRules.length, toCreate.length)
    if (toCreate.length === 0) return
    recurringGenDoneRef.current = true
    insertGeneratedEntriesIgnoringDuplicates(toCreate, user.id)
      .then((insertedIds) => {
        toCreate.forEach((e) => {
          if (insertedIds.has(e.id)) logRecurringEntryGenerated(e, '首页补生成')
          else logRecurringEntrySkipped(e.id, '首页补生成')
        })
        return reload()
      })
      .catch((e) => {
        console.error('固定收支规则自动生成记录失败', e)
        logModule('recurring', `[首页补生成] 写入失败：${e instanceof Error ? e.message : String(e)}`, 'error')
      })
  }, [user, recurringRules, entries, categories, jpHolidays, reload])

  // 每条记录按settings.currency统一换算后再参与后面的求和/占比计算(照旧App
  // dayTotal用reduce(...+toBase(...))的真实模式，见data/currencyDisplay.ts的说明)
  const displayEntries = useMemo(
    () => toDisplayEntries(entries, settings.currency, rates),
    [entries, settings.currency, rates]
  )

  const rangeLabel = formatDateRangeLabel(startDate, endDate)

  const summary = summarizeRange(displayEntries, startDate, endDate)
  const expenseShares = categoryBreakdownRange(displayEntries, categories, 'expense', startDate, endDate, lang)
  const incomeShares = categoryBreakdownRange(displayEntries, categories, 'income', startDate, endDate, lang)
  // 最近明细(#6)——只显示当前选中区间内的记录，排序用groupByDayPinned(见RecentEntriesList.tsx)。
  // R-22搜索框放在RecentEntriesList组件内部(标题下方、列表上方)，这里只按时间范围筛，
  // 不在这一层过滤搜索关键词——不然搜索结果是空的时候，RecentEntriesList拿到的entries
  // 也会是空数组，没法区分"这段时间本来就没数据"和"搜索没搜到"，标题+搜索框整个都会
  // 被组件自己的空状态判断隐藏掉
  const recentEntries = useMemo(
    () => displayEntries.filter((e) => e.date >= startDate && e.date <= endDate),
    [displayEntries, startDate, endDate]
  )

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

  const detailEntries = useMemo(() => {
    if (!detailSelection) return []
    return displayEntries.filter((e) => {
      if (e.type !== detailSelection.type || e.date < startDate || e.date > endDate) return false
      if (detailSelection.kind === 'category') return e.catCode === detailSelection.catCode
      return detailSelection.tagExclude ? e.tagCode !== detailSelection.tagCode : e.tagCode === detailSelection.tagCode
    })
  }, [detailSelection, displayEntries, startDate, endDate])

  const detailHeader: CategoryDetailHeader | null = useMemo(() => {
    if (!detailSelection) return null
    if (detailSelection.kind === 'category') {
      const cat = categories.find((c) => c.code === detailSelection.catCode)
      return cat ? { icon: cat.icon, color: cat.color, label: catLabel(cat, lang) } : null
    }
    // Material Symbols没有跟旧App自绘"tag"图标完全对应的名字，"sell"(价签图案)是
    // 最接近的现成图标；配色沿用donut图例行同一套TAG_MATCHED_COLOR/TAG_OTHER_COLOR，
    // 跟点进来之前看到的颜色保持一致
    return {
      icon: 'sell',
      color: detailSelection.tagExclude ? TAG_OTHER_COLOR : TAG_MATCHED_COLOR,
      label: detailSelection.tagLabelText,
    }
  }, [detailSelection, categories, lang])

  // R-17：下拉刷新——重新拉一次账目记录+分类/支付方式目录，两个互不依赖并行拉
  async function handleRefresh() {
    await Promise.all([reload(), reloadCatalog()])
  }

  return (
    <AppLayout
      title={t('appTitle')}
      onRefresh={handleRefresh}
      mainRef={mainRef}
      hideRateFab
      floatingContent={
        // R-XO：真机实测拖拽这个按钮会误触<main>的下拉刷新手势(触摸事件冒泡上去
        // 撞上usePullToRefresh挂在<main>上的原生监听器)——根治方案是不让它成为
        // <main>的DOM子节点，改用AppLayout.tsx新增的floatingContent插槽渲染在
        // <main>外面，不是放在这里的children里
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
      {/* entries缓存优先(见useEntries.ts)，比只走网络请求的catalog先就绪很多；catalog没
          就绪前渲染entries相关UI，分类名/颜色/图标全部找不到对应数据，会闪一下"英文图标名
          +统一灰色"的半成品画面——之前用if(!catalog)return null整页提前返回，连header/
          底部导航都出不来，真机上就是"进App白屏一段时间"；改成只在内容区域挡一个轻量的
          loading占位，外壳(header/bottom nav)立刻能看到。catalogLoading为false但catalog
          仍是null说明请求失败了(比如网络问题)，不能一直转圈圈却什么反馈都没有，
          CatalogLoadState按这两种状态分别显示转圈圈/错误提示+重试按钮 */}
      {!catalog ? (
        <CatalogLoadState loading={catalogLoading} onRetry={reloadCatalog} />
      ) : (
        <>
          <div ref={surfaceRef} {...rangeSwipe} data-dashboard-range-content data-range-mode={rangeMode} data-range-start={startDate} data-range-end={endDate}>
            <div className="mx-md mt-md mb-2">
              <DateRangeBar
                startDate={startDate}
                endDate={endDate}
                onChange={chooseRange}
              />
            </div>
            <BalanceCard summary={summary} currency={settings.currency} />
            <CategoryDonutCard
              expenseShares={expenseShares}
              incomeShares={incomeShares}
              onSelectCategory={(catCode, type) => setDetailSelection({ kind: 'category', catCode, type })}
              onSelectTagGroup={(sel: TagGroupSelection) => setDetailSelection({ kind: 'tag', ...sel })}
              resetKey={rangeLabel}
              currency={settings.currency}
              tagDimension={{
                entries: displayEntries,
                expenseTags: catalog.expenseTags,
                incomeTags: catalog.incomeTags,
                startDate,
                endDate,
              }}
            />
            {/* R-22搜索框(标题下方、列表上方)在组件内部自己渲染，见RecentEntriesList.tsx */}
            <RecentEntriesList
              entries={recentEntries}
              allEntries={displayEntries}
              categories={categories}
              tags={tags}
              paymentMethods={catalog.paymentMethods}
              currency={settings.currency}
              search={search}
              onSearchChange={setSearch}
              onViewAll={() => navigate('/history')}
              onEdit={(entry) => {
                setDetailSheetReturnMemory('dashboard', entry.id)
                goToAdd(`/add?editId=${entry.id}`)
              }}
              onCopy={(entry) => {
                setDetailSheetReturnMemory('dashboard', entry.id)
                goToAdd(`/add?copyId=${entry.id}`)
              }}
              onDelete={(entry) => setPendingDeleteId(entry.id)}
              focusEntryId={focusEntryId}
            />
          </div>

          <ConfirmDialog
            open={pendingDeleteId != null}
            title={t('confirmDeleteTitle')}
            message={t('confirmDeleteMessage')}
            onConfirm={confirmDelete}
            onCancel={() => setPendingDeleteId(null)}
          />

          <CategoryDetailSheet
            allEntries={displayEntries}
            open={detailSelection != null}
            header={detailHeader}
            categories={categories}
            paymentMethods={catalog.paymentMethods}
            tags={tags}
            rangeLabel={rangeLabel}
            entries={detailEntries}
            currency={settings.currency}
            onClose={() => setDetailSelection(null)}
            onEdit={(entry, position) => {
              setDetailSheetReturnMemory('dashboard-category', entry.id, detailSelection, position)
              goToAdd(`/add?editId=${entry.id}`)
            }}
            onCopy={(entry, position) => {
              setDetailSheetReturnMemory('dashboard-category', entry.id, detailSelection, position)
              goToAdd(`/add?copyId=${entry.id}`)
            }}
            onDelete={(entry) => setPendingDeleteId(entry.id)}
            initialViewEntryId={categoryDetailInitialEntryId}
            initialListPosition={categoryDetailInitialPosition}
          />
        </>
      )}
    </AppLayout>
  )
}
