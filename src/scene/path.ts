import * as THREE from 'three'

/**
 * Journey path (x, z). The Han River crossing is a deliberately STRAIGHT segment (x ≈ -10, z -330 … -520) so the bridge,
 * river and skyline can be built as axis-aligned modules. The last points run past the final stop so the road never visibly ends.
 */
/**
 * Track tightening (P1133B): empty connecting stretches after the river were cut ≈15 % of the world length. All layout code (chapters,
 * landmarks, transitions) still speaks the ORIGINAL z coordinates; `zMap` converts them to the tightened path and `tAtZ` does it for you.
 * The Han River section (z ≥ -545) is untouched.
 */
const ZSEG: [number, number, number][] = [ // [old z start, old z end, new length]
  [-545, -605, 25], [-605, -680, 75], [-680, -750, 22], [-750, -860, 75], [-860, -960, 30], [-960, -1100, 140],
  [-1100, -1150, 18], [-1150, -1430, 280], [-1430, -1490, 22], [-1490, -1700, 210],
]
export function zMap(z: number) {
  if (z >= -545) return z
  let acc = -545
  for (const [a, b, len] of ZSEG) {
    if (z >= b) return acc - ((a - z) / (a - b)) * len
    acc -= len
  }
  return acc + (z + 1700)
}
const pts0 = [
  [0, 0], [0, -80], [20, -170], [12, -260], [-10, -330],
  [-10, -400], [-10, -470], [-10, -540],
  [-26, -630], [4, -730], [40, -830], [32, -930], [0, -1030], [-30, -1130], [-20, -1230], [10, -1330], [12, -1420], [12, -1520], [12, -1640],
]
const pts = pts0.map(([x, z]) => new THREE.Vector3(x, 0, zMap(z)))

export const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5)
export const LENGTH = curve.getLength()
/** reference length the input/speed constants were tuned on; scales speeds so world speed stays constant */
export const REF_LENGTH = 815
export const SPEED_SCALE = REF_LENGTH / LENGTH
export const UP = new THREE.Vector3(0, 1, 0)

export const pointAt = (t: number, out = new THREE.Vector3()) => curve.getPointAt(Math.min(1, Math.max(0, t)), out)
export const tangentAt = (t: number, out = new THREE.Vector3()) => curve.getTangentAt(Math.min(1, Math.max(0, t)), out).setY(0).normalize()
export const rightOf = (tan: THREE.Vector3, out = new THREE.Vector3()) => out.set(-tan.z, 0, tan.x)
export const yawOf = (tan: THREE.Vector3) => Math.atan2(-tan.x, -tan.z)

/** progress t where the path first reaches depth z (z < 0) */
export function tAtZ(oldZ: number) {
  const z = zMap(oldZ)
  let lo = 0, hi = 1
  const p = new THREE.Vector3()
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; pointAt(mid, p); if (p.z > z) lo = mid; else hi = mid }
  return (lo + hi) / 2
}

/** The bike stops here (final portfolio stop); the road continues beyond it into the fog. */
export const T_END = 0.962
/** River crossing layout (world z). Water band between the two banks; deck spans a bit beyond each bank. */
export const RIVER = { zSouth: -372, zNorth: -478, x: -10 }

/** Seoul → Sydney cinematic window (world z), between the palace gate and the harbour. */
export const SYD = { z0: -1205, z1: -1345 }
export const SYD_T = [tAtZ(SYD.z0), tAtZ(SYD.z1)] as const
/** 0..1 progress through the transition window (0 outside). */
export const sydP = (t: number) => Math.min(1, Math.max(0, (t - SYD_T[0]) / (SYD_T[1] - SYD_T[0])))

// ---------- ride pacing: shorter total input/time without moving or cutting any landmark
/** z ranges around landmarks / hero sections that are ridden at the slower base pace; everything else (empty stretches) is ridden faster. */
const KEEP_Z: [number, number][] = [[-5, -35], [-35, -120], [-190, -320], [-335, -500], [-610, -670], [-750, -850], [-980, -1100], [-1150, -1240], [-1250, -1430], [-1490, -1600]]
const MUL_KEEP = 1.15, MUL_GAP = 2.0, MUL_RAMP = 30 // ≈ 29 % less total time / wheel input for the whole journey (see docs/PROGRESS.md)
const KEEP_N = KEEP_Z.map(([a, b]) => [zMap(a), zMap(b)] as [number, number])
const keepDist = (z: number) => { let d = 1e9; for (const [a, b] of KEEP_N) d = Math.min(d, z <= a && z >= b ? 0 : Math.min(Math.abs(z - a), Math.abs(z - b))); return d }
const PACE_N = 2000
const paceTab = (() => {
  const mul = new Float32Array(PACE_N + 1), inv = new Float32Array(PACE_N + 1), v = new THREE.Vector3()
  for (let i = 0; i <= PACE_N; i++) {
    pointAt(i / PACE_N, v); const k = Math.min(1, keepDist(v.z) / MUL_RAMP), sm = k * k * (3 - 2 * k)
    mul[i] = MUL_KEEP + (MUL_GAP - MUL_KEEP) * sm
    inv[i] = i === 0 ? 0 : inv[i - 1] + 0.5 * (1 / mul[i] + 1 / mul[i - 1]) / PACE_N
  }
  return { mul, inv }
})()
const paceAt = (tab: Float32Array, t: number) => { const f = Math.min(1, Math.max(0, t)) * PACE_N, i = Math.min(PACE_N - 1, Math.floor(f)); return tab[i] + (tab[i + 1] - tab[i]) * (f - i) }
/** how many times faster than the base pace the bike advances along the path at progress t (velocity/inertia stay in base units) */
export const speedMul = (t: number) => paceAt(paceTab.mul, t)
/** progress-equivalent distance at base pace (∫ dt / speedMul): pedals use it so the crank rate does not change with the pace */
export const baseProgress = (t: number) => paceAt(paceTab.inv, t)
