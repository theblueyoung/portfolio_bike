/** Device quality tier. Override with ?q=low|high. Used for DPR, shadows and density. */
export type Tier = 'low' | 'high'

function detect(): Tier {
  const q = new URLSearchParams(location.search).get('q')
  if (q === 'low' || q === 'high') return q
  const nav = navigator as Navigator & { deviceMemory?: number }
  const touch = matchMedia('(pointer: coarse)').matches
  const small = Math.min(screen.width, screen.height) < 700
  const weak = (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4
  return touch || small || weak ? 'low' : 'high'
}

export const TIER: Tier = detect()
export const QUALITY = {
  dpr: (TIER === 'low' ? [1, 1] : [1, 1.5]) as [number, number],
  shadowMap: TIER === 'low' ? 512 : 1024,
  antialias: TIER === 'high',
  shadows: true,
  fogFar: 700, // upper bound; each chapter sets its own fog distance (see data/chapters.ts)
}
