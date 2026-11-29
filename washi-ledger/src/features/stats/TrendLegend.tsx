import './TrendLegend.css'
import type { CSSProperties, KeyboardEvent } from 'react'
import { ScrollLegendList } from '../../design-system/components/ScrollLegendList'
import { useI18n } from '../../lib/i18n'
import type { TrendBucket, TrendLegendItem } from '../../data/summary'

interface TrendLegendProps {
  aggregate: TrendLegendItem[]
  selectedBucket: TrendBucket | null
  valuePrefix?: string
  valueColorClass?: string
  onSelectCategory?: (catCode: string) => void
  /** 聚合图例数据源整体切换时(比如切换按日/按月、切换收支类型、翻月年)传一个变化的
   * 值进来，图例滚动位置跟着回到顶部 */
  resetKey?: string | number
}

/** 趋势图下方的图例区——默认显示可见范围内的聚合图例(点一行钻取该分类明细)；点了某根
 * 柱子之后，切换成显示那一根柱子自己的分类拆分(替换掉聚合图例，不是弹窗)，逻辑照旧App
 * showTrendPointInfo()的"trendCatLegend隐藏、trendPointInfo顶上来"这套切换来 */
export function TrendLegend({
  aggregate,
  selectedBucket,
  valuePrefix = '¥',
  valueColorClass = 'text-action-ink',
  onSelectCategory,
  resetKey,
}: TrendLegendProps) {
  const { t } = useI18n()
  const formatValue = (value: number) => `${valuePrefix}${value.toLocaleString()}`
  // Share one value-column width across aggregate and selected states. Mixed-length
  // numbers and decimal values must not move the percentage column from row to row.
  const valueChars = Math.max(11, ...aggregate.map((item) => formatValue(item.value).length + 1),
    ...(selectedBucket?.detailSegments.map((item) => formatValue(item.value).length + 1) ?? []))
  const columns = { '--trend-value-width': `${valueChars}ch` } as CSSProperties

  function activateCategory(event: KeyboardEvent<HTMLDivElement>, key: string) {
    if (onSelectCategory && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      onSelectCategory(key)
    }
  }
  if (selectedBucket) {
    return (
      <div className="trend-legend mt-sm" style={columns} data-trend-legend="selected">
        <div className="trend-legend-header border-b border-dashed border-outline-variant pb-1 mb-2">
          {/* B-49续：这里之前显示selectedBucket.label——按日视图这个字段只是纯数字
              (比如"2")，因为同一个字段还要兼职柱状图下方横轴刻度("1 2 3...11"那排)，
              那边只需要裸数字。选中态详情头改成用selectedBucket.key——这个字段本来
              就是完整日期"YYYY-MM-DD"(按月视图是"YYYY-MM")，不用新增字段，横轴刻度
              那边的label不受影响 */}
          <span className="text-body-lg text-on-surface">{selectedBucket.key}</span>
          <span className={`trend-legend-total font-serif text-stat-figure font-semibold ${valueColorClass}`}>
            {formatValue(selectedBucket.total)}
          </span>
        </div>
        {selectedBucket.detailSegments.length === 0 ? (
          <p className="text-body-md text-on-surface-variant text-center py-2">{t('noRecordsThisDay')}</p>
        ) : (
          <ScrollLegendList key={selectedBucket.label}>
            <div className="trend-legend-rows">
              {selectedBucket.detailSegments.map((seg) => (
                <div key={seg.key} className="trend-legend-row py-1">
                  <span className="trend-legend-category text-body-md text-on-surface">
                    <i className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: seg.color }} aria-hidden="true" />
                    <span className="truncate" title={seg.label}>{seg.label}</span>
                  </span>
                  <span className="trend-legend-ratio text-tab-label font-sans text-on-surface-variant">
                    {Math.round(selectedBucket.total > 0 ? seg.value / selectedBucket.total * 100 : 0)}%
                  </span>
                  <span className="trend-legend-value text-body-md text-on-surface-variant">
                    {formatValue(seg.value)}
                  </span>
                </div>
              ))}
            </div>
          </ScrollLegendList>
        )}
      </div>
    )
  }

  if (aggregate.length === 0) return null

  return (
    <div className="trend-legend mt-sm" style={columns} data-trend-legend="aggregate">
    <ScrollLegendList key={resetKey}>
      <div className="trend-legend-rows">
        {aggregate.map((item) => (
          <div
            key={item.key}
            role={onSelectCategory ? 'button' : undefined}
            tabIndex={onSelectCategory ? 0 : undefined}
            onClick={onSelectCategory ? () => onSelectCategory(item.key) : undefined}
            onKeyDown={onSelectCategory ? (event) => activateCategory(event, item.key) : undefined}
            className="trend-legend-row py-1 text-left"
          >
            <span className="trend-legend-category text-body-md text-on-surface">
              <i className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} aria-hidden="true" />
              <span className="truncate" title={item.label}>{item.label}</span>
            </span>
            <span className="trend-legend-ratio text-tab-label font-sans text-on-surface-variant">{Math.round(item.ratio * 100)}%</span>
            <span className="trend-legend-value text-body-md text-on-surface-variant">
              {formatValue(item.value)}
            </span>
          </div>
        ))}
      </div>
    </ScrollLegendList>
    </div>
  )
}
