import { useEffect } from 'react'
import { journey, useUi } from '../store/journey'
import { SPEED_SCALE } from '../scene/path'

/** Input adds velocity impulses (progress/s). Rig integrates them with friction → speed follows scroll speed, coasts to a stop. */
const WHEEL_K = 0.00015 * SPEED_SCALE // per px of wheel delta (scaled so world speed is path-length independent)
const TOUCH_K = 0.0004 * SPEED_SCALE // per px of touch drag
const KEY_DV = 0.02 * SPEED_SCALE

export function useInput(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const push = (dv: number) => {
      const ui = useUi.getState()
      if (!ui.started) { if (dv <= 0) return; ui.setStarted(true) } // intro: only a forward (down / swipe up / ↓) input starts the ride
      if (journey.fast) { journey.fast = false; journey.velocity = 0 } // user input cancels Skip
      journey.impulse += dv
      if (!useUi.getState().scrolled) useUi.getState().setScrolled()
    }
    const wheel = (e: WheelEvent) => { e.preventDefault(); const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY; push(Math.max(-400, Math.min(400, dy)) * WHEEL_K) }
    let ty = 0
    const ts = (e: TouchEvent) => { ty = e.touches[0].clientY }
    const tm = (e: TouchEvent) => { e.preventDefault(); const y = e.touches[0].clientY; push((ty - y) * TOUCH_K); ty = y }
    const key = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); push(KEY_DV) }
      else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); push(-KEY_DV) }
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
