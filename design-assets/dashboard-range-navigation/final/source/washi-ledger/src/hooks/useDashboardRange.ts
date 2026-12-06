import { useCallback, useEffect, useRef, useState } from 'react'
import { App } from '@capacitor/app'
import { loadDashboardRange, saveDashboardRange } from '../lib/dateRangeStorage'
import { currentDashboardMonth, dashboardRangePaging, isCurrentDashboardMonth, shiftDashboardRange, type DashboardRangeSelection, type RangeDirection } from '../lib/dashboardRange'

export function useDashboardRange() {
  const [range, setRange] = useState<DashboardRangeSelection>(() => loadDashboardRange() ?? { ...currentDashboardMonth(), mode: 'current-month', paging: 'month' })
  const latest = useRef(range)
  latest.current = range
  useEffect(() => saveDashboardRange(range, range.mode, range.paging), [range])

  useEffect(() => {
    let timer = 0, disposed = false
    let nativeHandle: { remove: () => void } | undefined
    const check = () => {
      if (disposed) return
      clearTimeout(timer)
      const now = new Date()
      setRange(previous => previous.mode === 'current-month' && !isCurrentDashboardMonth(previous, now)
        ? { ...currentDashboardMonth(now), mode: 'current-month', paging: 'month' } : previous)
      // Daily local-midnight scheduling stays below setTimeout's limit, even in long months.
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = window.setTimeout(check, tomorrow.getTime() - now.getTime() + 50)
    }
    const visible = () => { if (document.visibilityState === 'visible') check() }
    check()
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('focus', check)
    window.addEventListener('pageshow', check)
    void App.addListener('appStateChange', ({ isActive }) => { if (isActive) check() }).then(handle => {
      if (disposed) handle.remove()
      else nativeHandle = handle
    })
    return () => {
      disposed = true
      clearTimeout(timer)
      nativeHandle?.remove()
      document.removeEventListener('visibilitychange', visible)
      window.removeEventListener('focus', check)
      window.removeEventListener('pageshow', check)
    }
  }, [])

  const chooseRange = useCallback((startDate: string, endDate: string) => {
    const next = { startDate, endDate }
    setRange({ ...next, mode: isCurrentDashboardMonth(next) ? 'current-month' : 'manual', paging: dashboardRangePaging(next) })
  }, [])
  const shiftRange = useCallback((direction: RangeDirection) => {
    const previous = latest.current
    const shifted = shiftDashboardRange(previous, direction, previous.paging)
    if (shifted === previous) return
    const next: DashboardRangeSelection = { ...shifted, mode: 'manual', paging: previous.paging }
    latest.current = next
    setRange(next)
  }, [])
  return { ...range, chooseRange, shiftRange }
}
