import * as THREE from 'three'
import { CHAPTERS } from '../data/chapters'

const sm = (x: number) => x * x * (3 - 2 * x)
export interface Env { sky: THREE.Color; ground: THREE.Color; fog: THREE.Color; dist: number; height: number; fov: number; look: number }
const tmp: Env = { sky: new THREE.Color(), ground: new THREE.Color(), fog: new THREE.Color(), dist: 0, height: 0, fov: 0, look: 1.15 }
const a = new THREE.Color(), b = new THREE.Color()
const BLEND = 0.035

/** Blend chapter parameters across boundaries (cinematic transition between places). */
export function envAt(t: number): Env {
  let i = 0
  for (let k = 0; k < CHAPTERS.length; k++) if (t >= CHAPTERS[k].start) i = k
  const cur = CHAPTERS[i], nxt = CHAPTERS[Math.min(i + 1, CHAPTERS.length - 1)]
  const toNext = nxt.start - t
  const f = i < CHAPTERS.length - 1 && toNext < BLEND ? sm(1 - toNext / BLEND) : 0
  for (const k of ['sky', 'ground', 'fog'] as const) {
    a.set(cur[k]); b.set(nxt[k]); tmp[k].copy(a).lerp(b, f)
  }
  tmp.dist = cur.cam.dist + (nxt.cam.dist - cur.cam.dist) * f
  tmp.height = cur.cam.height + (nxt.cam.height - cur.cam.height) * f
  tmp.fov = cur.cam.fov + (nxt.cam.fov - cur.cam.fov) * f
  const l0 = cur.cam.look ?? 1.15, l1 = nxt.cam.look ?? 1.15
  tmp.look = l0 + (l1 - l0) * f
  return tmp
}
