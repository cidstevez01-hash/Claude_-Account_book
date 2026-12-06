import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import type { RangeDirection } from '../lib/dashboardRange'

/** Horizontal paging on the page surface; controls, chart gestures and sheets retain ownership. */
export function useDashboardRangeSwipe(onSwipe: (direction: RangeDirection) => void, disabled: boolean) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const gesture = useRef<{ id: number; x: number; y: number; axis: 'pending' | 'horizontal' } | null>(null)
  const suppressClickUntil = useRef(0)
  const cancel = () => { gesture.current = null }
  useEffect(() => {
    window.addEventListener('blur', cancel)
    return () => window.removeEventListener('blur', cancel)
  }, [])

  function blocked(target: EventTarget | null) {
    const root = surfaceRef.current
    if (!(target instanceof Element) || !root?.contains(target)) return true
    for (let el: Element | null = target; el && el !== root; el = el.parentElement) {
      if (el.matches('input,textarea,select,[contenteditable]:not([contenteditable="false"]),svg,canvas,a,[role="slider"],[role="dialog"],[aria-modal="true"],.fixed,[data-dashboard-swipe-ignore]')) return true
      if (el instanceof HTMLElement && el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true
    }
    return false
  }
  function onPointerDown(event: PointerEvent) {
    if (!event.isPrimary) { cancel(); return }
    suppressClickUntil.current = 0
    gesture.current = !disabled && event.button === 0 && event.pointerType !== 'mouse' && !blocked(event.target)
      ? { id: event.pointerId, x: event.clientX, y: event.clientY, axis: 'pending' } : null
  }
  function onPointerMove(event: PointerEvent) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    const dx = Math.abs(event.clientX - start.x), dy = Math.abs(event.clientY - start.y)
    if (start.axis === 'pending' && Math.max(dx, dy) >= 12) {
      if (dy > dx * 1.2) cancel()
      else if (dx > dy * 1.5) start.axis = 'horizontal'
    }
  }
  function onPointerUp(event: PointerEvent) {
    const start = gesture.current
    cancel()
    if (!start || disabled || start.id !== event.pointerId || blocked(event.target)) return
    const dx = event.clientX - start.x, dy = event.clientY - start.y
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    suppressClickUntil.current = performance.now() + 350
    onSwipe(dx < 0 ? 'next' : 'previous')
  }
  function onClickCapture(event: MouseEvent) {
    if (event.detail === 0 || performance.now() >= suppressClickUntil.current) return
    suppressClickUntil.current = 0
    event.preventDefault()
    event.stopPropagation()
  }
  return { surfaceRef, handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: cancel, onLostPointerCapture: cancel, onClickCapture, style: { touchAction: 'pan-y pinch-zoom' } } }
}
