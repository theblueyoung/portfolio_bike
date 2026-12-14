import { useEffect } from 'react'
import { journey, useUi } from '../store/journey'

/** Virtual scroll: wheel / touch / keys drive journey.target (supports reverse). */
export function useInput(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const push = (d: number) => {
      journey.fast = false
      journey.target = Math.min(1, Math.max(0, journey.target + d))
      if (!useUi.getState().scrolled) useUi.getState().setScrolled()
    }
    const wheel = (e: WheelEvent) => { e.preventDefault(); const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY; push(Math.max(-300, Math.min(300, dy)) / 14000) }
    let ty = 0
    const ts = (e: TouchEvent) => { ty = e.touches[0].clientY }
    const tm = (e: TouchEvent) => { e.preventDefault(); const y = e.touches[0].clientY; push((ty - y) / 2600); ty = y }
    const key = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); push(0.012) }
      else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); push(-0.012) }
    }
    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('touchstart', ts, { passive: true })
    window.addEventListener('touchmove', tm, { passive: false })
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('wheel', wheel); window.removeEventListener('touchstart', ts)
      window.removeEventListener('touchmove', tm); window.removeEventListener('keydown', key)
    }
  }, [enabled])
}
