import { useMemo } from 'react'
import * as THREE from 'three'
import Water from './Water'
import Inst, { xf, seg, type InstItem } from './Inst'
import { facadeMaterial, groundMaterial, mat } from './materials'
import { RIVER, LENGTH, pointAt } from './path'

/**
 * HERO SECTION — Han River bridge & Seoul skyline (chapter 03 "Change").
 * Layout (world z): south bank → arch bridge over the water → north bank. Everything is axis-aligned around x = RIVER.x.
 * One facade shader for all buildings, layered skyline rows for atmospheric depth, analytic water, tied-arch bridge with hangers.
 */
const BX = RIVER.x, ZS = RIVER.zSouth, ZN = RIVER.zNorth
const WATER_Y = -9
const ZC = (ZS + ZN) / 2
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const col = (h: string) => new THREE.Color(h)

// ---------- geometry helpers
function slope(z0: number, z1: number, y0: number, y1: number, width = 5000, cx = 0) {
  const g = new THREE.BufferGeometry()
  const hw = width / 2, xa = cx - hw, xb = cx + hw
  g.setAttribute('position', new THREE.Float32BufferAttribute([xa, y0, z0, xb, y0, z0, xa, y1, z1, xb, y1, z1], 3))
  g.setIndex(z1 < z0 ? [0, 1, 2, 1, 3, 2] : [0, 2, 1, 1, 2, 3]); g.computeVertexNormals(); return g
}

// ---------- skyline
/** keep the skyline off the actual road: the path wanders (e.g. x≈+40 near z=-830), so a fixed x-window is not enough */
const ROAD_PTS: [number, number][] = (() => { const o: [number, number][] = [], v = new THREE.Vector3(); for (let d = 0; d < LENGTH; d += 4) { pointAt(d / LENGTH, v); o.push([v.x, v.z]) } return o })()
const onRoad = (x: number, z: number, r = 12) => { const lim = 9 + r; for (const [px, pz] of ROAD_PTS) { const dx = px - x, dz = pz - z; if (dx * dx + dz * dz < lim * lim) return true } return false }
/** Low-frequency "district" field: 0 = low-rise / park gap, 1 = dense tower cluster. Keeps the skyline from reading as a uniform wall. */
const district = (x: number, seed: number) => {
  const v = 0.5 + 0.5 * Math.sin(x * 0.0105 + seed) * Math.sin(x * 0.0041 + seed * 2.1) + 0.22 * Math.sin(x * 0.027 + seed * 3.7)
  return Math.min(1, Math.max(0, v))
}
function skyline() {
  const r = rng(11)
  const palette = ['#a8b3c1', '#c6c1b6', '#8c9ab0', '#d6d0c2', '#7d8ba0', '#b6bdc8', '#cdbfae', '#5f7389', '#b79f8c', '#e2dccf'].map(col)
  const items: InstItem[] = []
  const add = (x: number, z: number, w: number, h: number, d: number, c: THREE.Color) => items.push({ m: xf(x, h / 2, z, w, h, d), c })
  const row = (zBase: number, dirZ: number, rows: number, hMin: number, hSpan: number, towerP: number, towerH: [number, number], clear: (x: number, z: number) => boolean, seed: number) => {
    for (let rr = 0; rr < rows; rr++) {
      const z0 = zBase + dirZ * (rr * 46 + r() * 8)
      for (let x = -1150; x < 1150; ) {
        const f = district(x, seed + rr * 0.7)
        const w = 9 + r() * 15 + f * 6, d = 12 + r() * 18
        const z = z0 + dirZ * r() * 16
        const gap = f < 0.16 && r() < 0.7                                                 // plazas / parks between districts
        const tower = r() < towerP * (0.25 + f * 1.9) * (rr < 2 ? 0.4 : 1.2)
        const base = (hMin + r() * hSpan * (0.35 + f)) * (1 + rr * 0.14)
        if (!gap && !clear(x, z)) {
          const c = palette[Math.floor(r() * palette.length)]
          if (tower) {
            const H = towerH[0] + r() * (towerH[1] - towerH[0]) * (0.5 + f)
            const kind = r()
            if (kind < 0.55) { add(x + w / 2, z, w * 0.9, H, d * 0.9, c) }
            else {                                                                         // setback tower: podium + shaft + crown
              add(x + w / 2, z, w * 1.25, H * 0.28, d * 1.2, c)
              add(x + w / 2, z, w * 0.85, H * 0.78, d * 0.8, c)
              items.push({ m: xf(x + w / 2, H * 0.78 + (H * 0.22) / 2, z, w * 0.5, H * 0.22, d * 0.5), c })
            }
          } else add(x + w / 2, z, w, base, d, c)
        }
        x += w + (gap ? 10 + r() * 18 : 1.5 + r() * 5)
      }
    }
  }
  // north bank (ahead): mid-rise Seoul with clustered towers
  row(ZN - 44, -1, 8, 10, 26, 0.07, [55, 125], (x, z) => Math.abs(x - BX) < 34 || onRoad(x, z) || (z < -600 && onRoad(x, z, 70)), 0.6) // beyond the first rows keep a wide view corridor around the (tightened) road so Namsan stays visible
  // south bank (behind): Gangnam — denser, taller, different district phase
  row(ZS + 44, +1, 8, 16, 34, 0.11, [75, 175], (x, z) => (Math.abs(x - BX) < 64 && z > -380) || onRoad(x, z), 2.4)
  // Lotte-World-Tower-like tapered landmark
  const lotte: InstItem[] = []
  const lc = col('#cfd6df')
  for (let i = 0; i < 9; i++) { const w = 24 - i * 2.4, h = 20; lotte.push({ m: xf(190, 20 * i + h / 2, ZS + 150, w, h, w, 0.2), c: lc }) }
  lotte.push({ m: xf(190, 192, ZS + 150, 2.2, 36, 2.2, 0.2), c: col('#e6e9ee') })
  return { items, lotte }
}

// ---------- bridge
const ARCH_Z0 = -360, ARCH_Z1 = -490, ARCH_H = 17, ARCH_X = 7.5, ARCH_LEAN = 3.4
const archC = (ARCH_Z0 + ARCH_Z1) / 2, archHalf = (ARCH_Z0 - ARCH_Z1) / 2
const archY = (z: number) => ARCH_H * (1 - Math.pow((z - archC) / archHalf, 2))
const archX = (y: number) => ARCH_X - ARCH_LEAN * (y / ARCH_H)

function Bridge() {
  const steel = '#f1ede4'
  const ribs = useMemo(() => [-1, 1].map((s) => {
    const pts: THREE.Vector3[] = []
    for (let k = 0; k <= 26; k++) { const z = ARCH_Z0 - (k / 26) * (ARCH_Z0 - ARCH_Z1), y = archY(z); pts.push(new THREE.Vector3(BX + s * archX(y), y, z)) }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 52, 0.5, 6, false)
  }), [])
  const hangers = useMemo(() => {
    const l: InstItem[] = [], c = col('#ece6d6')
    for (let k = 1; k < 26; k++) {                                   // 25 hangers at an even 5.0 spacing
      const z = ARCH_Z0 - k * 5, y = archY(z); if (y < 1.5) continue
      for (const s of [-1, 1]) l.push({ m: seg(new THREE.Vector3(BX + s * 6.6, 0.8, z), new THREE.Vector3(BX + s * archX(y), y, z), 0.09), c })
    }
    return l
  }, [])
  const braces = useMemo(() => {
    const l: InstItem[] = [], c = col(steel)
    for (const z of [-385, -405, -425, -445, -465]) { const y = archY(z), x = archX(y); l.push({ m: xf(BX, y - 0.2, z, x * 2, 0.34, 0.34), c }) }
    return l
  }, [])
  const deck = useMemo(() => {
    const l: InstItem[] = []
    l.push({ m: xf(BX, -0.75, ZC, 15.4, 1.3, 146), c: col('#e2ddd3') })     // deck slab
    l.push({ m: xf(BX, -1.95, ZC, 12.6, 1.1, 146), c: col('#7d776d') })     // under-girder (darker: reads as a shadowed underside)
    for (const s of [-1, 1]) {
      l.push({ m: xf(BX + s * 7.55, 0.45, ZC, 0.35, 1.2, 146), c: col('#f3efe7') })      // parapet / fascia
      l.push({ m: xf(BX + s * 6.5, 1.05, ZC, 0.14, 0.12, 146), c: col('#8e8a82') })      // hand rail (darker for contrast)
    }
    for (const z of [-395, -425, -455]) for (const s of [-1, 1]) l.push({ m: xf(BX + s * 4.4, (WATER_Y - 0.6 - 2.5) / 2, z, 2.1, 6.2 + Math.abs(WATER_Y) - 8.6, 7.5), c: col('#d3cdc2') })
    for (const z of [-395, -425, -455]) l.push({ m: xf(BX, -2.9, z, 12.4, 0.9, 5.2), c: col('#c6c0b4') })   // pier caps
    return l
  }, [])
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), [])
  const m = mat(steel, { rough: 0.55, metal: 0.1 })
  const warm = mat('#e9e2d0', { emissive: '#d9c79c', ei: 0.18, rough: 0.7 })
  return (
    <>
      {ribs.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow />)}
      <Inst list={deck} geometry={box} material={mat('#ffffff', { rough: 0.9 })} />
      <Inst list={braces} geometry={box} material={m} />
      <Inst list={hangers} geometry={cyl} material={warm} cast={false} />
    </>
  )
}

const LAWN_X: [number, number][] = [[-2500, -22], [2, 2500]]
// ---------- banks, embankments, promenade
function Banks() {
  const geos = useMemo(() => ({
    south: slope(ZS, ZS - 15, -0.02, WATER_Y),
    north: slope(ZN, ZN + 15, -0.02, WATER_Y),
    // lawns leave a corridor around the road (x in [-22, 2]): they used to sit above the road surface and cover it on the bridge approaches
    parkS: LAWN_X.map(([a, b]) => slope(ZS + 4, ZS + 40, 0.03, 0.03, b - a, (a + b) / 2)),
    parkN: LAWN_X.map(([a, b]) => slope(ZN - 4, ZN - 40, 0.03, 0.03, b - a, (a + b) / 2)),
  }), [])
  const stuff = useMemo(() => {
    const r = rng(5), trees: InstItem[] = [], trunks: InstItem[] = [], walk: InstItem[] = [], poles: InstItem[] = []
    const greens = ['#6f9a63', '#7fae6f', '#5d8a58', '#86b074'].map(col)
    for (const [z, side] of [[ZS + 10, 1], [ZN - 10, -1]] as const) {
      for (const [xa, xb] of LAWN_X) walk.push({ m: xf((xa + xb) / 2, 0.02, z - side * -2.5, xb - xa, 0.04, 5), c: col('#d8cfbd') })    // promenade strip, split around the road corridor (it used to cross the carriageway and hide the lane lines)
      for (let x = -520; x < 520; x += 8 + r() * 5) {
        if (Math.abs(x - BX) < 15) continue
        const s = 0.9 + r() * 0.8
        trunks.push({ m: xf(x, 0.7 * s, z + side * (r() * 3), s, s, s), c: col('#6e5640') })
        trees.push({ m: xf(x, 2.5 * s, z + side * (r() * 3), s * 1.15, s * 1.2, s * 1.15, r() * 3), c: greens[Math.floor(r() * greens.length)] })
      }
      // riverside park: tree clumps of varied size inland from the promenade (fills the flat band between bank and city)
      for (let k = 0; k < 110; k++) {
        const cx = -560 + r() * 1120; if (Math.abs(cx - BX) < 30) continue
        const n = 2 + Math.floor(r() * 4)
        for (let q = 0; q < n; q++) {
          const x = cx + (r() - 0.5) * 12, zz = z - side * (7 + r() * 26), s = 0.8 + r() * 1.5
          trunks.push({ m: xf(x, 0.7 * s, zz, s, s, s), c: col('#6e5640') })
          trees.push({ m: xf(x, 2.5 * s, zz, s * 1.15, s * 1.25, s * 1.15, r() * 3), c: greens[Math.floor(r() * greens.length)] })
        }
      }
      for (let x = -500; x < 500; x += 26) if (Math.abs(x - BX) > 12) poles.push({ m: xf(x, 3.1, z - side * 2.5, 0.12, 6.2, 0.12), c: col('#4b4f57') })
    }
    return { trees, trunks, walk, poles }
  }, [])
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const trunk = useMemo(() => new THREE.CylinderGeometry(0.13, 0.2, 1.4, 6), [])
  const crown = useMemo(() => new THREE.IcosahedronGeometry(1.35, 1), [])
  const pole = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), [])
  const lawn = mat('#7c9a62', { rough: 1, polygon: true })
  return (
    <>
      <mesh geometry={geos.south} material={mat('#7f9669', { rough: 1 })} receiveShadow />
      <mesh geometry={geos.north} material={mat('#7f9669', { rough: 1 })} receiveShadow />
      {geos.parkS.map((g, i) => <mesh key={'s' + i} geometry={g} material={lawn} receiveShadow />)}
      {geos.parkN.map((g, i) => <mesh key={'n' + i} geometry={g} material={lawn} receiveShadow />)}
      <Inst list={stuff.walk} geometry={box} material={mat('#ffffff', { rough: 1 })} cast={false} />
      <Inst list={stuff.trunks} geometry={trunk} material={mat('#ffffff')} />
      <Inst list={stuff.trees} geometry={crown} material={mat('#ffffff', { rough: 0.9 })} />
      <Inst list={stuff.poles} geometry={pole} material={mat('#ffffff')} cast={false} />
    </>
  )
}

export default function HanRiver() {
  const sky = useMemo(skyline, [])
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const fm = facadeMaterial()
  return (
    <>
      {/* ground on both sides (the river valley is left open) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, (ZS + 700) / 2]} material={groundMaterial} receiveShadow><planeGeometry args={[5000, 700 - ZS]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, (ZN - 3200) / 2]} material={groundMaterial} receiveShadow><planeGeometry args={[5000, 3200 + ZN]} /></mesh>
      <Water position={[0, WATER_Y, ZC]} size={[5000, ZS - ZN + 40]} />
      <Banks />
      <Bridge />
      <Inst list={sky.items} geometry={box} material={fm} cast={false} receive={false} />
      <Inst list={sky.lotte} geometry={box} material={fm} cast={false} receive={false} />
    </>
  )
}
