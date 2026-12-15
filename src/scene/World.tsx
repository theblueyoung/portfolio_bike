import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { journey } from '../store/journey'
import { useTranslation } from 'react-i18next'
import { CHAPTERS, chapterIndexAt } from '../data/chapters'
import { zMap, LENGTH, pointAt, tangentAt, rightOf, yawOf, T_END } from './path'
import Landmarks, { cathedralPose } from './Landmarks'
import HanRiver from './HanRiver'
import Inst, { xf, type InstItem } from './Inst'
import Glow from './Glow'
import { facadeMaterial, mat } from './materials'

export const ROAD_W = 8
const SIDEWALK = 2.4
const BRIDGE_Z: [number, number] = [-502, -348] // generic props are skipped over the river crossing
const CLEAR_Z: [number, number][] = [[zMap(-1218), zMap(-1162)], [-62, -28], [-128, -84]] // landmark staging: no generic buildings

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

function ribbon(a: number, b: number, y: number) {
  const N = 1400
  const pos: number[] = [], idx: number[] = []
  const p = new THREE.Vector3(), tan = new THREE.Vector3(), r = new THREE.Vector3()
  for (let i = 0; i <= N; i++) {
    const t = i / N
    pointAt(t, p); tangentAt(t, tan); rightOf(tan, r)
    pos.push(p.x + r.x * a, y, p.z + r.z * a, p.x + r.x * b, y, p.z + r.z * b)
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx); g.computeVertexNormals()
  return g
}

function build() {
  const rand = rng(7)
  const buildings: InstItem[] = [], trunks: InstItem[] = [], round: InstItem[] = [], pines: InstItem[] = [], dashes: InstItem[] = []
  const poles: InstItem[] = [], heads: InstItem[] = [], glow: THREE.Vector3[] = []
  const p = new THREE.Vector3(), tan = new THREE.Vector3(), r = new THREE.Vector3()
  const C = (h: string) => new THREE.Color(h)
  const inBridge = (z: number) => z < BRIDGE_Z[1] && z > BRIDGE_Z[0]
  const cleared = (z: number) => CLEAR_Z.some(([a, b]) => z >= a && z <= b)

  for (let d = 4; d < LENGTH - 4; d += 6) { // dashed centre line
    const t = d / LENGTH; pointAt(t, p); tangentAt(t, tan)
    dashes.push({ m: xf(p.x, 0.04, p.z, 0.2, 0.02, 2.6, yawOf(tan)), c: C('#f4efe0') })
  }

  const edge = ROAD_W / 2 + SIDEWALK
  // road corridor guard: on tight bends a roadside object placed with the LOCAL offset can land on another stretch of road.
  // Reject anything whose footprint comes closer than (edge + margin) to ANY point of the path.
  const samples: [number, number][] = []
  for (let d = 0; d < LENGTH; d += 3) { pointAt(d / LENGTH, p); samples.push([p.x, p.z]) }
  const clearOfRoad = (x: number, z: number, radius: number) => { const lim = edge + 2.5 + radius; const l2 = lim * lim; for (const [sx, sz] of samples) { const dx = sx - x, dz = sz - z; if (dx * dx + dz * dz < l2) return false } return true }
  // keep the Myeongdong Cathedral's spire in view: no tall generic building within 12 m of the sight line (rider at Connection entry -> cathedral), nor on its footprint
  const sightBlocked = (x: number, z: number, h: number) => {
    if (h < 7) return false
    const ax = cathedralPose.from.x, az = cathedralPose.from.z, bx = cathedralPose.x, bz = cathedralPose.z
    const vx = bx - ax, vz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)))
    return Math.hypot(x - (ax + vx * k), z - (az + vz * k)) < (k > 0.9 ? 30 : 12)
  }
  for (let d = 8; d < LENGTH - 8; d += 1) {
    const t = d / LENGTH, ch = CHAPTERS[chapterIndexAt(t)]
    pointAt(t, p); tangentAt(t, tan); rightOf(tan, r)
    const yaw = yawOf(tan), bridge = inBridge(p.z)

    // street lamps (consistent across all chapters), alternating sides
    if (d % 30 === 0) {
      const side = (d / 30) % 2 ? 1 : -1, off = ROAD_W / 2 + SIDEWALK - 0.5
      const x = p.x + r.x * side * off, z = p.z + r.z * side * off
      poles.push({ m: xf(x, 3.2, z, 0.1, 6.4, 0.1), c: C('#3f434b') })
      const hx = x - r.x * side * 1.0, hz = z - r.z * side * 1.0
      dashes.push({ m: xf((x + hx) / 2, 6.38, (z + hz) / 2, 1.05, 0.09, 0.09, yaw), c: C('#3f434b') }) // lamp arm (box list shared with dashes)
      heads.push({ m: xf(hx, 6.3, hz, 0.7, 0.16, 0.34, yaw), c: C('#fff3d6') })
      glow.push(new THREE.Vector3(hx, 6.1, hz))
    }

    if (!bridge && !cleared(p.z) && d % Math.max(2, Math.round(ch.spacing)) === 0) {
      for (const side of [-1, 1]) {
        if (ch.kind === 'harbor' && rand() < 0.6) continue
        const w = 5 + rand() * 5, dep = 5 + rand() * 6
        const h = ch.h[0] + rand() * (ch.h[1] - ch.h[0])
        const off = edge + 3 + dep / 2 + rand() * 4
        const col = C(ch.palette[Math.floor(rand() * ch.palette.length)])
        const bx = p.x + r.x * side * off, bz = p.z + r.z * side * off
        if (!clearOfRoad(bx, bz, Math.max(w, dep) * 0.62) || sightBlocked(bx, bz, h)) continue
        buildings.push({ m: xf(bx, h / 2, bz, w, h, dep, yaw), c: col })
        if ((ch.kind === 'city' || ch.kind === 'river') && h > 12 && rand() < 0.7) { // second row for depth
          const h2 = h * (0.6 + rand() * 0.7), o2 = off + 14 + rand() * 6
          if (clearOfRoad(p.x + r.x * side * o2, p.z + r.z * side * o2, Math.max(w, dep) * 0.7) && !sightBlocked(p.x + r.x * side * o2, p.z + r.z * side * o2, h2)) buildings.push({ m: xf(p.x + r.x * side * o2, h2 / 2, p.z + r.z * side * o2, w + 2, h2, dep + 2, yaw), c: C(ch.palette[Math.floor(rand() * ch.palette.length)]) })
        }
      }
    }
    const pine = ch.kind === 'hill' || ch.kind === 'palace'
    const treeEvery = pine ? 4 : bridge ? 0 : 8
    if (treeEvery && d % treeEvery === 0 && !cleared(p.z)) {
      for (const side of [-1, 1]) {
        const off = edge - 0.6 + (ch.kind === 'hill' ? rand() * 16 : rand() * 1.2)
        const x = p.x + r.x * side * off, z = p.z + r.z * side * off, sc = 0.8 + rand() * 0.7
        if (!clearOfRoad(x, z, 0.6 * sc)) continue
        trunks.push({ m: xf(x, 0.7 * sc, z, sc, sc, sc), c: C('#6e5640') })
        const cc = C(ch.crown).offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.08)
        if (pine) pines.push({ m: xf(x, 2.5 * sc, z, sc, sc, sc, rand() * 3), c: cc })
        else round.push({ m: xf(x, 2.6 * sc, z, sc * 1.1, sc * 1.25, sc * 1.1, rand() * 3), c: cc })
      }
    }
  }
  return { buildings, trunks, round, pines, dashes, poles, heads, glow }
}

function Signs() {
  const { t } = useTranslation('chapters')
  // mount the drei <Html> roots one tick after commit: creating/unmounting their React roots during the (StrictMode) render phase logged
  // "Attempted to synchronously unmount a root while React was already rendering" in dev.
  const [on, setOn] = useState(false)
  useEffect(() => { const id = setTimeout(() => setOn(true), 0); return () => clearTimeout(id) }, [])
  // only signs within ~110 m of the rider are mounted, so distant ones never show up as white specks above the skyline (also fewer DOM nodes)
  const [near, setNear] = useState<number[]>([])
  useFrame(() => {
    const n: number[] = []
    CHAPTERS.forEach((c, i) => { if (Math.abs(journey.current - (c.start + 0.008)) * LENGTH < 110) n.push(i) })
    setNear((o) => (o.length === n.length && o.every((v, k) => v === n[k]) ? o : n))
  })
  if (!on) return null
  return <>
    {CHAPTERS.map((c, i) => {
      if (!near.includes(i)) return null
      const pt = pointAt(c.start + 0.008), tan = tangentAt(c.start + 0.008), r = rightOf(tan)
      return (
        <group key={c.id} position={[pt.x + r.x * 15, 4.4, pt.z + r.z * 15]}>
          <Html transform distanceFactor={9} center rotation={[0, yawOf(tan) - 0.5, 0]} pointerEvents="none">
            <div className="sign3d">
              <span className="sign3d-n">{String(i + 1).padStart(2, '0')}</span>
              <strong>{t(`${c.id}.title`)}</strong>
              <em>{t(`${c.id}.place`)}</em>
            </div>
          </Html>
        </group>
      )
    })}
  </>
}

export default function World() {
  const data = useMemo(build, [])
  const geo = useMemo(() => ({
    box: new THREE.BoxGeometry(1, 1, 1),
    trunk: new THREE.CylinderGeometry(0.13, 0.2, 1.4, 6),
    round: new THREE.IcosahedronGeometry(1.3, 1),
    pine: new THREE.ConeGeometry(1.15, 3.0, 7),
    pole: new THREE.CylinderGeometry(1, 1, 1, 6),
    road: ribbon(-ROAD_W / 2, ROAD_W / 2, 0.02),
    walkL: ribbon(-ROAD_W / 2 - SIDEWALK, -ROAD_W / 2, 0.1),
    walkR: ribbon(ROAD_W / 2, ROAD_W / 2 + SIDEWALK, 0.1),
    curbL: ribbon(-ROAD_W / 2 - 0.2, -ROAD_W / 2, 0.14),
    curbR: ribbon(ROAD_W / 2, ROAD_W / 2 + 0.2, 0.14),
    lineL: ribbon(-ROAD_W / 2 + 0.35, -ROAD_W / 2 + 0.47, 0.035),
    lineR: ribbon(ROAD_W / 2 - 0.47, ROAD_W / 2 - 0.35, 0.035),
  }), [])
  const white = mat('#ffffff', { rough: 0.9 })
  return (
    <>
      <mesh geometry={geo.road} receiveShadow><meshStandardMaterial color="#35383f" roughness={0.95} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={geo.walkL} receiveShadow material={mat('#d9d3c7', { rough: 1 })} />
      <mesh geometry={geo.walkR} receiveShadow material={mat('#d9d3c7', { rough: 1 })} />
      <mesh geometry={geo.curbL} receiveShadow material={mat('#b9b3a7', { rough: 1 })} />
      <mesh geometry={geo.curbR} receiveShadow material={mat('#b9b3a7', { rough: 1 })} />
      <mesh geometry={geo.lineL} material={mat('#f1ecdd', { rough: 1 })} />
      <mesh geometry={geo.lineR} material={mat('#f1ecdd', { rough: 1 })} />
      <Inst list={data.dashes} geometry={geo.box} material={white} cast={false} />
      <Inst list={data.buildings} geometry={geo.box} material={facadeMaterial()} />
      <Inst list={data.trunks} geometry={geo.trunk} material={white} />
      <Inst list={data.round} geometry={geo.round} material={white} />
      <Inst list={data.pines} geometry={geo.pine} material={white} />
      <Inst list={data.poles} geometry={geo.pole} material={white} cast={false} />
      <Inst list={data.heads} geometry={geo.box} material={mat('#fff3d6', { emissive: '#ffd08a', ei: 1.2 })} cast={false} />
      <Glow points={data.glow} />
      <HanRiver />
      <Landmarks />
      <Signs />
    </>
  )
}
export { T_END }
