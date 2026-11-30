import { useState } from 'react'
import { tintColor } from '../../lib/color'
import { useI18n } from '../../lib/i18n'
import { formatCurrency } from '../../data/currencyDisplay'
import { catLabel, subLabel, payLabel } from '../../lib/catalogLabel'
import { PaymentMethodIcon } from '../transactions/PaymentMethodIcon'
import { ThemeIcon } from '../../design-system/components/ThemeIcon'
import { getReceiptSignedUrl } from '../../data/receiptStorage'
import { openReceiptDocumentNative } from '../../lib/receiptViewer'
import { ReceiptPreviewSheet } from './ReceiptPreviewSheet'
import type { Category, Entry, PaymentMethod } from '../../types'

interface EntryCardProps {
  entry: Entry
  category?: Category
  paymentMethod?: PaymentMethod
  /** DOM id，配合仪表盘/明细页"保存后定位到这条记录"用scrollIntoView找它 */
  id?: string
  /** 新建/编辑/复制保存后跳回来，需要有个视觉提示告诉用户"就是这条"，
   * 短暂高亮几秒后自动退场 */
  highlighted?: boolean
  /** 日历页积分模式用——右侧金额改显示这笔记录的积分数(entry.points)而不是金额，
   * 不传就是原来的金额展示(其它所有调用处都不传，行为不变) */
  amountDisplay?: 'currency' | 'points'
  /** 日历使用收支语义色；其余调用默认沿用原主题主/辅色。 */
  amountTone?: 'theme' | 'income-expense'
}

/** Regular cards open EntryDetailSheet; inline comparison records only reuse the artwork. */
type EntryCardInteraction =
  | { readOnly: true; onOpenDetail?: never }
  | { readOnly?: false; onOpenDetail: (entry: Entry) => void }

/** 单条记账记录卡片——R-42改版：不再是"点击展开操作抽屉"，点击整张卡片直接打开
 * EntryDetailSheet(查看详情只读弹层，编辑/复制/删除三个图标现在挂在那个弹层自己的
 * 头部，见EntryDetailSheet.tsx)。之前"编辑/复制/删除只在仪表盘提供"这条限制随这次
 * 改版一起取消了——操作入口统一收进详情弹层，复用EntryCard的5个地方(仪表盘/明细页/
 * 日历页/仪表盘和统计页各自的分类钻取弹层)现在都一样，不再需要按调用方传不传
 * handler来决定要不要显示按钮 */
export function EntryCard({ entry, category, paymentMethod, onOpenDetail, readOnly = false, id, highlighted, amountDisplay = 'currency', amountTone = 'theme' }: EntryCardProps & EntryCardInteraction) {
  const { t, lang } = useI18n()
  const isIncome = entry.type === 'income'
  const CardContent = readOnly ? 'div' : 'button'

  // R-43：恢复卡片右上角"骑缝章"小票角标(2026-09-16定稿，R-41合并进详情弹层时被
  // 删掉)——方便不点进详情弹层就能一眼看出哪条记录带凭证，角标本身也是独立的
  // "快速预览"入口。点击行为照抄去掉角标之前的handleViewReceipt()：原生优先调
  // FileViewer走系统QuickLook全屏预览，网页/沙盒没有这个能力才兜底用
  // ReceiptPreviewSheet弹层——跟详情弹层里逐行点开单张完全同一套，不是另起一套。
  // 多张凭证时原生QuickLook没法做"当前第几张/左右切换"这种自定义UI，一次只能开
  // 一个文档，所以先弹一个轻量选择列表(receiptPickerOpen)挑是哪一张，选中后再按
  // 上面同一套原生优先/网页兜底逻辑打开那一张，不做应用内翻页
  const [receiptBusyPath, setReceiptBusyPath] = useState<string | null>(null)
  const [receiptPickerOpen, setReceiptPickerOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  async function handleViewReceipt(path: string) {
    if (receiptBusyPath) return
    setReceiptBusyPath(path)
    try {
      const url = await getReceiptSignedUrl(path)
      const openedNative = await openReceiptDocumentNative(url)
      if (!openedNative) {
        setPreviewUrl(url)
        setPreviewOpen(true)
      }
      setReceiptPickerOpen(false)
    } catch (e) {
      console.error('查看レシート凭证失败', e)
    } finally {
      setReceiptBusyPath(null)
    }
  }

  function handleReceiptBadgeClick() {
    if (entry.receiptPaths.length === 1) {
      handleViewReceipt(entry.receiptPaths[0])
    } else {
      setReceiptPickerOpen(true)
    }
  }
  // "分类·子分类"——照旧App renderEntry()的catLine真实格式(有子分类才拼，没有就只显示分类)；
  // 名字按当前语言取(catLabel/subLabel)，不是硬编码.zh
  const sub = category?.subs.find((s) => s.code === entry.subCode)
  const title = category
    ? sub
      ? `${catLabel(category, lang)} · ${subLabel(sub, lang)}`
      : catLabel(category, lang)
    : entry.note || '—'
  return (
    <div
      id={id}
      className={`entry-card relative flex flex-col bg-surface-container-lowest mb-4 transition-shadow duration-500 ${
        highlighted ? 'ring-2 ring-primary' : ''
      }`}
    >
      {/* R-32续：overflow-hidden从外层.entry-card本体挪到这个内层wrapper——.entry-card
          自己的圆角是靠:nth-child(odd/even)交替出18px/8px不对称角，外层要是直接套一层
          新的<div>包起来，.entry-card会变成永远是自己那层wrapper的第1个子元素，nth-child
          交替规律就全废了。改成外层.entry-card不变(还是列表里直接相邻的那个元素，
          交替规律不受影响)，只在内部单独包一层裁切容器(rounded-[inherit]跟随外层圆角，
          不用关心具体是哪一种角) */}
      <div className="overflow-hidden rounded-[inherit]">
        {/* B-73：有小票角标的卡片右侧多留16px(p-3的12px基础上加到pr-7=28px)，
            让金额数字跟角标可见32px圆章之间留出实测够用的间距(实测验证过28px能让
            横向重叠归零，留约4px空隙)——角标自己的-top-4/-right-3.5定位历史上就
            没变过(查过从R-32首次加上到R-40删除到R-43恢复全部提交，这组数值从没
            被调过)，不去碰它避免牵连出之前修过的"角标压日期分组标题"那个问题，
            只调金额这边留白。只给有小票的卡片加，没有角标的卡片不需要多留白 */}
        <CardContent
          type={readOnly ? undefined : 'button'}
          className={`w-full flex items-center p-3 text-left ${!readOnly && entry.receiptPaths.length > 0 ? 'pr-7' : ''}`}
          onClick={readOnly ? undefined : () => onOpenDetail?.(entry)}
        >
          <div
            className="entry-category-icon w-[38px] h-[38px] rounded-full flex items-center justify-center mr-3 shrink-0"
            style={{ background: category ? tintColor(category.color, 0.85) : 'var(--color-surface-container-highest)' }}
          >
            <ThemeIcon
              className="material-symbols-outlined text-xl"
              style={{
                color: category ? category.color : 'var(--color-on-surface-variant)',
                fontVariationSettings: "'FILL' 1",
              }}
             icon={category?.icon || (isIncome ? 'payments' : 'category')} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-sans text-body-lg font-medium text-on-surface truncate">{title}</p>
            {/* R-15：账目明细补上支付方式(图标+文字)，照旧App.entry-meta/.pay-badge真实结构——
                支付方式徽标和备注同一行并排展示，不是备注单独占一行 */}
            {(paymentMethod || entry.note) && (
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                {paymentMethod && (
                  <span className="entry-payment-badge inline-flex items-center gap-1 text-[11px] text-on-surface-variant bg-surface-container rounded-md px-1.5 py-px shrink-0">
                    <PaymentMethodIcon method={paymentMethod} size={12} />
                    {payLabel(paymentMethod, lang)}
                  </span>
                )}
                {/* R-XO：flex-wrap容器里flex子项默认min-width是auto(按内容撑开)，
                    单靠truncate(overflow:hidden)不会生效——备注要真的超长省略显示，
                    得让这一项能在行内被压缩到剩余空间以内(min-w-0)才行，不是
                    只加truncate就够 */}
                {entry.note && (
                  <span className="min-w-0 flex-1 text-xs text-on-surface-variant truncate">{entry.note}</span>
                )}
              </div>
            )}
          </div>
          {amountDisplay === 'points' ? (
            <p className="font-serif text-entry-amount shrink-0 ml-2" style={{ color: 'var(--color-tertiary)' }}>
              +{entry.points ?? 0}
              {t('calendarPointsUnit')}
            </p>
          ) : (
            <p
              className="font-serif text-entry-amount shrink-0 ml-2"
              style={{ color: amountTone === 'income-expense'
                ? (isIncome ? 'var(--color-income)' : 'var(--color-expense)')
                : (isIncome ? 'var(--color-secondary)' : 'var(--color-primary)') }}
            >
              {isIncome ? '+' : '-'}
              {formatCurrency(entry.amount, entry.currency)}
            </p>
          )}
        </CardContent>
      </div>

      {/* R-43：角标是.entry-card(relative)的直接子节点，跟上面overflow-hidden的
          裁切容器是兄弟关系而不是嵌套在它里面——这样"一半探出卡片外"才不会被
          overflow-hidden裁掉。不能嵌进上面那个<button>内部(HTML不允许button套
          button)，所以只能放在这里，用stopPropagation()防止点击角标时顺带冒泡
          触发卡片整体的onOpenDetail */}
      {!readOnly && entry.receiptPaths.length > 0 && (
        <button
          type="button"
          aria-label={t('receiptViewAria')}
          onClick={(e) => {
            e.stopPropagation()
            handleReceiptBadgeClick()
          }}
          // R-43：定位数值(-top-4 -right-3.5)不是随手写的——2026-09-16历史设计
          // 就反推验证过这组数值，让44px透明热区内居中的32px视觉圆章落在"圆心压在
          // 卡片右上角边框线上，一半在卡片内一半探出卡片外"这个位置，之前随手写的
          // -top-2 -right-2偏了，这次改回历史定稿的数值，不是另起一套
          className="absolute -top-4 -right-3.5 z-10 w-11 h-11 flex items-center justify-center"
        >
          <span
            className="relative w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-md"
            style={{
              background: 'color-mix(in srgb, var(--color-surface-container-lowest) 70%, transparent)',
              border: '1.5px dashed var(--color-primary)',
              color: 'var(--color-primary)',
            }}
          >
            {/* B-XX：b34f6a2加过的"点击角标等签名URL+原生插件下载PDF期间换成转圈"
                效果，R-43恢复角标+B-70改成原生优先逻辑时漏接了receiptBusyPath这个
                状态判断，角标图标一直是静态的。补上——32px圆形容器装22px的
                .ios-spinner(跟选择列表里那行用的同一套)，不用额外缩放 */}
            {receiptBusyPath ? (
              <span className="ios-spinner relative z-[1] text-primary">
                {Array.from({ length: 8 }, (_, i) => (
                  <i key={i} style={{ transform: `rotate(${i * 45}deg)`, animationDelay: `${i * 0.125 - 1}s` }} />
                ))}
              </span>
            ) : (
              <ThemeIcon icon="receipt_long" effect="ring" size={16} className="text-[16px]" />
            )}
          </span>
        </button>
      )}

      {/* 多张凭证先选哪一张——行样式照抄设置页SettingsRow同一套列表项语言(左侧圆形
          图标+文字+右侧chevron_right)，不是详情弹层那套超链接文字行，让它看起来
          是"点了会跳转查看"的列表项而不是段落里的文字链接。外壳(遮罩+从底部滑入的
          圆角卡片+虚线分隔)还是跟ReceiptPreviewSheet/CategoryDetailSheet同一套规范，
          没换。单张凭证不会用到这个，直接在handleReceiptBadgeClick()里跳过 */}
      {receiptPickerOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center" onClick={(e) => e.stopPropagation()}>
          <div className="absolute inset-0 bg-inverse-surface/40 backdrop-blur-[2px]" onClick={() => setReceiptPickerOpen(false)} />
          <div className="relative z-10 w-full max-w-[480px] bg-surface rounded-t-[24px] shadow-xl flex flex-col overflow-hidden">
            <header className="flex items-center justify-between px-md h-16 border-b-[1.5px] border-dashed border-outline-variant shrink-0">
              <h2 className="font-serif text-headline-md text-on-surface">{t('receiptPickerTitle')}</h2>
              <button
                type="button"
                aria-label={t('closeAria')}
                onClick={() => setReceiptPickerOpen(false)}
                className="w-8 h-8 flex items-center justify-center text-on-surface-variant"
              >
                <ThemeIcon className="material-symbols-outlined" icon="close" />
              </button>
            </header>
            <div
              className="px-md pt-md flex flex-col gap-2"
              style={{ paddingBottom: 'calc(var(--spacing-md) + env(safe-area-inset-bottom))' }}
            >
              {entry.receiptPaths.map((path, i) => (
                <button
                  key={path}
                  type="button"
                  disabled={receiptBusyPath !== null}
                  onClick={() => handleViewReceipt(path)}
                  className="w-full flex items-center justify-between p-sm rounded-lg bg-surface-container-lowest border-b-2 border-outline-variant disabled:opacity-50"
                >
                  <div className="flex items-center gap-md">
                    <div className="relative w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                      {receiptBusyPath === path ? (
                        // B-55/B-59踩过的坑：.ios-spinner的22px是固定几何关系，不能用inline
                        // style缩放覆盖，直接按原尺寸用——22px在这个40px圆里刚好居中不挤
                        <span className="ios-spinner text-on-surface-variant">
                          {Array.from({ length: 8 }, (_, j) => (
                            <i key={j} style={{ transform: `rotate(${j * 45}deg)`, animationDelay: `${j * 0.125 - 1}s` }} />
                          ))}
                        </span>
                      ) : (
                        <ThemeIcon icon="receipt_long" effect="bare" className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-body-lg text-on-surface">
                      {t('entryDetailReceiptLabel')} {i + 1}
                    </span>
                  </div>
                  <ThemeIcon className="material-symbols-outlined text-[18px] text-on-surface-variant" icon="chevron_right" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ReceiptPreviewSheet open={previewOpen} url={previewUrl} onClose={() => setPreviewOpen(false)} />
    </div>
  )
}
