import { ThemeIcon } from '../../icons/Icon'
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useDraggableFab } from '../../hooks/useDraggableFab'
import { useKeyboardInset } from '../../hooks/useKeyboardInset'
import { useSettings } from '../../hooks/useSettings'
import { loadMainFabPosition, saveMainFabPosition } from '../../lib/mainFabPosition'
import { isWinterTheme } from '../../lib/themeSkin'
import { useI18n } from '../../lib/i18n'
import { fabFanOffsets } from '../../lib/fabFanLayout'
import './MainActionFab.css'

/** Shared by home/history/stats: tap creates; hold opens a fan of secondary
 * actions. Theme styling and draggable edge snapping remain unchanged. */

export interface MainFabAction {
  key: string
  icon: string
  ariaLabel: string
  onActivate: () => void
}

interface MainActionFabProps {
  icon: string
  ariaLabel: string
  onPrimaryActivate: () => void
  actions: MainFabAction[]
}

const FAB_SIZE = 58
const SUB_SIZE = 48

const DEFAULT_RIGHT_CSS = 'max(20px, calc(50% - 240px + 20px))'
const DEFAULT_BOTTOM_CSS = 'calc(6rem + 24px)'

interface SubLayout {
  right: number
  bottom: number
  offsets: { x: number; y: number }[]
}

export function MainActionFab({ icon, ariaLabel, onPrimaryActivate, actions }: MainActionFabProps) {
  const { t } = useI18n()
  const menuId = useId()
  const hintId = useId()
  const menuRef = useRef<HTMLDivElement>(null)
  const focusAction = useRef(false)
  const keyboardOpenRef = useRef(false)
  const { settings } = useSettings()
  const isSummer = settings.themeSkin === 'summer' || settings.themeSkin === 'autumn'
  const accentToken = isSummer || isWinterTheme(settings.themeSkin) ? '--color-primary' : '--color-secondary'
  const keyboardOpen = useKeyboardInset() > 0
  const [expanded, setExpanded] = useState(false)
  const [subLayout, setSubLayout] = useState<SubLayout | null>(null)
  // 子按钮弹出的入场动画开关——跟subLayout分开一个state：subLayout要在展开那一刻
  // 就用useLayoutEffect同步算好最终位置(避免先出现在错误位置再跳过去这种闪烁)，
  // 但入场动画需要"先挂载在起始态、下一帧再切到目标态"才能被CSS transition插值，
  // 两者时机不一样，不能合并成一个state
  const [subVisible, setSubVisible] = useState(false)

  const { pos, snapping, elRef, bind, consumeJustDragged, consumeJustTapped } = useDraggableFab<HTMLButtonElement>({
    size: FAB_SIZE,
    loadPosition: loadMainFabPosition,
    savePosition: saveMainFabPosition,
    // 正在展开的状态下开始拖拽主按钮，子按钮位置会跟主按钮当前位置对不上(子按钮
    // 是展开那一刻算好定住的，不会跟着拖拽实时重算)，直接先收起，只留主按钮跟手动
    onDragStart: () => setExpanded(false),
    // 参考iOS AssistiveTouch：只能停在左右两侧边缘、纵向避开顶部安全区，不是能
    // 停在屏幕任意位置(RateShortcutFab.tsx保持原样，没开这个)
    snapToEdge: true,
    onTap: activatePrimary,
    onLongPress: () => { if (!keyboardOpenRef.current) setExpanded(true) },
    longPressDelay: 450,
  })

  function activatePrimary() {
    if (keyboardOpen) return
    if (expanded) setExpanded(false)
    else onPrimaryActivate()
  }

  useLayoutEffect(() => {
    if (!expanded) return
    const close = () => setExpanded(false)
    const visibilityChanged = () => { if (document.hidden) close() }
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        elRef.current?.focus()
      }
    }
    window.addEventListener('resize', close)
    window.addEventListener('blur', close)
    window.addEventListener('pagehide', close)
    document.addEventListener('visibilitychange', visibilityChanged)
    document.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('resize', close)
      window.removeEventListener('blur', close)
      window.removeEventListener('pagehide', close)
      document.removeEventListener('visibilitychange', visibilityChanged)
      document.removeEventListener('keydown', escape)
    }
  }, [expanded, elRef])

  // 键盘弹出时整组收起隐藏(见下方style)，收起态就没必要保留展开内容，避免键盘
  // 收起后突然又冒出一组来历不明的子按钮
  useLayoutEffect(() => {
    keyboardOpenRef.current = keyboardOpen
    if (keyboardOpen) setExpanded(false)
  }, [keyboardOpen])

  // Measure once on opening, fan toward the screen interior and away from the header.
  useLayoutEffect(() => {
    if (!expanded) {
      setSubLayout(null)
      setSubVisible(false)
      return
    }
    const el = elRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const headerBottom = document.querySelector('[data-app-header]')?.getBoundingClientRect().bottom ?? 0
    setSubLayout({
      right: window.innerWidth - rect.right + (rect.width - SUB_SIZE) / 2,
      bottom: window.innerHeight - rect.bottom + (rect.height - SUB_SIZE) / 2,
      offsets: fabFanOffsets(rect, { width: window.innerWidth, height: window.innerHeight }, actions.length, headerBottom + 16),
    })
    setSubVisible(false)
    const raf = requestAnimationFrame(() => {
      setSubVisible(true)
      if (focusAction.current) {
        menuRef.current?.querySelector('button')?.focus()
        focusAction.current = false
      }
    })
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded])

  function handleClick() {
    if (consumeJustDragged()) return
    // pointerup已经通过onTap处理过这次轻点了，这次click是它自然的后续，不能再
    // 展开/收起一次(不然一次轻点等于toggle两次，视觉上跟"没反应"一样)——只有
    // 键盘Enter/Space这类没有对应pointer事件序列触发的click才会走到下面这行
    if (consumeJustTapped()) return
    activatePrimary()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      // Clear pointer-only suppression before a separate keyboard activation.
      consumeJustDragged()
      consumeJustTapped()
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault()
      focusAction.current = true
      setExpanded(true)
    }
  }

  const rightCss = pos ? `${pos.right}px` : DEFAULT_RIGHT_CSS
  const bottomCss = pos ? `${pos.bottom}px` : DEFAULT_BOTTOM_CSS
  // 松手贴边那一下才需要right的过渡动画，拖拽过程中(snapping为false)要1:1跟手，
  // 不能有transition延迟——跟keyboardOpen那部分transform/opacity的过渡是各自独立的
  const positionTransition = snapping ? 'right 0.22s ease, ' : ''

  return (
    <>
      {expanded && (
        <div
          className="fixed inset-0 z-[54] bg-inverse-surface/30 backdrop-blur-[1px] transition-opacity"
          onClick={() => setExpanded(false)}
          data-main-fab-backdrop
          aria-hidden="true"
        />
      )}

      <div id={menuId} ref={menuRef} role="group" aria-label={t('mainFabAria')}>
      {expanded &&
        subLayout &&
        actions.map((action, i) => (
          <button
            key={action.key}
            data-main-fab-action={action.key}
            type="button"
            aria-label={action.ariaLabel}
            onClick={() => {
              setExpanded(false)
              action.onActivate()
            }}
            className="fixed z-[55] flex items-center justify-center rounded-full"
            style={{
              width: SUB_SIZE,
              height: SUB_SIZE,
              right: `${subLayout.right}px`,
              bottom: `${subLayout.bottom}px`,
              background: 'color-mix(in srgb, var(--color-surface-container-lowest) 55%, transparent)',
              backdropFilter: 'blur(8px) saturate(140%)',
              WebkitBackdropFilter: 'blur(8px) saturate(140%)',
              border: `1.5px dashed var(${accentToken})`,
              color: `var(${accentToken})`,
              boxShadow: '0 3px 10px -4px rgba(0,0,0,.3)',
              transform: subVisible ? `translate(${subLayout.offsets[i].x}px, ${subLayout.offsets[i].y}px) scale(1)` : 'translate(0, 0) scale(0.5)',
              opacity: subVisible ? 1 : 0,
              transitionProperty: 'transform, opacity',
              transitionDuration: '0.18s',
              transitionDelay: `${i * 0.03}s`,
              transitionTimingFunction: 'ease',
            }}
          >
            {/* 同一份呼吸光晕实现照抄RateShortcutFab.tsx的.rate-fab-glow——渐变末端
                写死rgba到0而不是字面量transparent(浑浊过渡色那个坑，见
                RateShortcutFab.tsx的详细说明)，不重新踩一遍 */}
            <span
              className="rate-fab-glow absolute rounded-full pointer-events-none"
              style={{
                inset: -8,
                background: isSummer
                  ? 'radial-gradient(circle, rgba(232, 93, 74, 0.45) 0%, rgba(232, 93, 74, 0) 70%)'
                  : `radial-gradient(circle, color-mix(in srgb, var(${accentToken}) 45%, transparent) 0%, color-mix(in srgb, var(${accentToken}) 0%, transparent) 70%)`,
              }}
              aria-hidden="true"
            />
            <ThemeIcon className="material-symbols-outlined text-2xl relative" icon={action.icon} />
          </button>
        ))}
      </div>

      <span id={hintId} className="sr-only">{t('mainFabHoldHint')}</span>
      <button
        ref={elRef}
        type="button"
        data-main-fab
        aria-label={expanded ? t('closeAria') : ariaLabel}
        aria-expanded={expanded}
        aria-controls={menuId}
        aria-describedby={hintId}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onContextMenu={(event) => event.preventDefault()}
        {...bind}
        className="autumn-main-fab stamp-shadow fixed z-[55] flex items-center justify-center w-[58px] h-[58px] rounded-full bg-primary text-fab-icon active:scale-90"
        style={{
          right: rightCss,
          bottom: bottomCss,
          touchAction: 'none',
          WebkitTouchCallout: 'none',
          userSelect: 'none',
          transform: keyboardOpen ? 'translateY(150%)' : undefined,
          opacity: keyboardOpen ? 0 : 1,
          pointerEvents: keyboardOpen ? 'none' : undefined,
          transition: `${positionTransition}transform 0.2s ease, opacity 0.2s ease`,
          boxShadow: 'var(--shadow-main-fab, 0 4px 0 var(--color-primary-container))',
        }}
      >
        <ThemeIcon
          className="material-symbols-outlined text-3xl"
          style={{
            display: 'inline-block',
            transform: expanded ? 'rotate(45deg)' : undefined,
            transition: 'transform 0.2s ease',
          }}
         icon={icon} />
      </button>
    </>
  )
}
