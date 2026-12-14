import * as THREE from 'three'

/**
 * Journey path (x, z). The Han River crossing is a deliberately STRAIGHT segment (x ≈ -10, z -330 … -520) so the bridge,
 * river and skyline can be built as axis-aligned modules. The last points run past the final stop so the road never visibly ends.
 */
const pts = [
  [0, 0], [0, -80], [20, -170], [12, -260], [-10, -330],
  [-10, -400], [-10, -470], [-10, -540],
  [-26, -630], [4, -730], [40, -830], [32, -930], [0, -1030], [-30, -1130], [-20, -1230], [10, -1330], [12, -1420], [12, -1520], [12, -1640],
].map(([x, z]) => new THREE.Vector3(x, 0, z))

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
export function tAtZ(z: number) {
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
