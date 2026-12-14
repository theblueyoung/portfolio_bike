import { useMemo } from 'react'
import * as THREE from 'three'
import Water from './Water'
import Inst, { xf, seg, type InstItem } from './Inst'
import { facadeMaterial, groundMaterial, mat } from './materials'
import { RIVER } from './path'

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
function slope(z0: number, z1: number, y0: number, y1: number, width = 5000) {
  const g = new THREE.BufferGeometry()
  const hw = width / 2
  g.setAttribute('position', new THREE.Float32BufferAttribute([-hw, y0, z0, hw, y0, z0, -hw, y1, z1, hw, y1, z1], 3))
  g.setIndex(z1 < z0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); return g
}

// ---------- skyline
function skyline() {
  const r = rng(11)
  const palette = ['#a8b3c1', '#c6c1b6', '#8c9ab0', '#d6d0c2', '#7d8ba0', '#b6bdc8', '#cdbfae'].map(col)
  const items: InstItem[] = []
  const add = (x: number, z: number, w: number, h: number, d: number, c: THREE.Color) => items.push({ m: xf(x, h / 2, z, w, h, d), c })
  const row = (zBase: number, dirZ: number, rows: number, hMin: number, hSpan: number, towerP: number, towerH: [number, number], clear: (x: number, z: number) => boolean) => {
    for (let rr = 0; rr < rows; rr++) {
      const z0 = zBase + dirZ * rr * 44
      for (let x = -1150; x < 1150; ) {
        const w = 10 + r() * 14, d = 12 + r() * 16
        const z = z0 + dirZ * r() * 14
        const tower = r() < towerP * (rr < 2 ? 0.5 : 1.3)
        const h = tower ? towerH[0] + r() * (towerH[1] - towerH[0]) : hMin + r() * hSpan * (0.6 + rr * 0.1)
        if (!clear(x, z)) add(x + w / 2, z, w, h, d, palette[Math.floor(r() * palette.length)])
        x += w + 1.5 + r() * 5
      }
    }
  }
  // north bank (ahead): mid-rise city of Seoul with a few towers
  row(ZN - 34, -1, 7, 12, 30, 0.06, [60, 120], (x) => Math.abs(x - BX) < 34 || (x > -150 && x < 120 && false))
  // south bank (behind): Gangnam — denser, taller
  row(ZS + 34, +1, 7, 20, 40, 0.1, [80, 170], (x, z) => Math.abs(x - BX) < 64 && z > -380)
  // Lotte-World-Tower-like tapered landmark (south bank, to the right when looking back / left-behind from the bridge)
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
    const l: InstItem[] = [], c = col(steel)
    for (let z = ARCH_Z0 - 5; z > ARCH_Z1 + 4; z -= 5) {
      const y = archY(z); if (y < 2) continue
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
    l.push({ m: xf(BX, -1.95, ZC, 12.6, 1.1, 146), c: col('#a9a399') })     // under-girder
    for (const s of [-1, 1]) {
      l.push({ m: xf(BX + s * 7.55, 0.45, ZC, 0.35, 1.2, 146), c: col('#f3efe7') })      // parapet / fascia
      l.push({ m: xf(BX + s * 6.5, 1.05, ZC, 0.12, 0.1, 146), c: col('#dcd7cc') })      // hand rail
    }
    for (const z of [-395, -425, -455]) for (const s of [-1, 1]) l.push({ m: xf(BX + s * 4.4, (WATER_Y - 0.6 - 2.5) / 2, z, 2.1, 6.2 + Math.abs(WATER_Y) - 8.6, 7.5), c: col('#d3cdc2') })
    for (const z of [-395, -425, -455]) l.push({ m: xf(BX, -2.9, z, 12.4, 0.9, 5.2), c: col('#c6c0b4') })   // pier caps
    return l
  }, [])
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), [])
  const m = mat(steel, { rough: 0.55, metal: 0.1 })
  const warm = mat('#fff1d0', { emissive: '#ffcf8a', ei: 0.5, rough: 0.6 })
  return (
    <>
      {ribs.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow />)}
      <Inst list={deck} geometry={box} material={mat('#ffffff', { rough: 0.9 })} />
      <Inst list={braces} geometry={box} material={m} />
      <Inst list={hangers} geometry={cyl} material={warm} cast={false} />
    </>
  )
}

// ---------- banks, embankments, promenade
function Banks() {
  const geos = useMemo(() => ({
    south: slope(ZS, ZS - 15, -0.02, WATER_Y),
    north: slope(ZN, ZN + 15, -0.02, WATER_Y),
  }), [])
  const stuff = useMemo(() => {
    const r = rng(5), trees: InstItem[] = [], trunks: InstItem[] = [], walk: InstItem[] = [], poles: InstItem[] = []
    const greens = ['#6f9a63', '#7fae6f', '#5d8a58', '#86b074'].map(col)
    for (const [z, side] of [[ZS + 10, 1], [ZN - 10, -1]] as const) {
      walk.push({ m: xf(0, 0.02, z - side * -2.5, 5000, 0.04, 5), c: col('#d8cfbd') })    // promenade strip
      for (let x = -520; x < 520; x += 8 + r() * 5) {
        if (Math.abs(x - BX) < 15) continue
        const s = 0.9 + r() * 0.8
        trunks.push({ m: xf(x, 0.7 * s, z + side * (r() * 3), s, s, s), c: col('#6e5640') })
        trees.push({ m: xf(x, 2.5 * s, z + side * (r() * 3), s * 1.15, s * 1.2, s * 1.15, r() * 3), c: greens[Math.floor(r() * greens.length)] })
      }
      for (let x = -500; x < 500; x += 26) if (Math.abs(x - BX) > 12) poles.push({ m: xf(x, 3.1, z - side * 2.5, 0.12, 6.2, 0.12), c: col('#4b4f57') })
    }
    return { trees, trunks, walk, poles }
  }, [])
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const trunk = useMemo(() => new THREE.CylinderGeometry(0.13, 0.2, 1.4, 6), [])
  const crown = useMemo(() => new THREE.IcosahedronGeometry(1.35, 1), [])
  const pole = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), [])
  return (
    <>
      <mesh geometry={geos.south} material={mat('#8da17a', { rough: 1 })} receiveShadow />
      <mesh geometry={geos.north} material={mat('#8da17a', { rough: 1 })} receiveShadow />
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
