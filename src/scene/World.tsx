import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useTranslation } from 'react-i18next'
import { CHAPTERS, chapterIndexAt } from '../data/chapters'
import { LENGTH, pointAt, tangentAt, rightOf, yawOf } from './path'
import Landmarks from './Landmarks'

/** progress ranges where generic buildings are skipped (landmark staging) */
const CLEAR: [number, number][] = [[0.745, 0.775], [0.025, 0.04], [0.065, 0.085]]
const cleared = (t: number) => CLEAR.some(([a, b]) => t >= a && t <= b)

const ROAD_W = 8
const SIDEWALK = 2.4

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

function ribbon(a: number, b: number, y: number) {
  const N = 700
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

interface Inst { m: THREE.Matrix4; c: THREE.Color }

function build() {
  const rand = rng(7)
  const buildings: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [], dashes: Inst[] = [], posts: Inst[] = []
  const p = new THREE.Vector3(), tan = new THREE.Vector3(), r = new THREE.Vector3()
  const q = new THREE.Quaternion(), s = new THREE.Vector3(), pos = new THREE.Vector3()
  const place = (list: Inst[], x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, color: string) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
    list.push({ m: new THREE.Matrix4().compose(pos.set(x, y, z), q, s.set(sx, sy, sz)), c: new THREE.Color(color) })
  }

  // road dashes
  for (let d = 4; d < LENGTH - 4; d += 6) {
    const t = d / LENGTH; pointAt(t, p); tangentAt(t, tan)
    place(dashes, p.x, 0.04, p.z, yawOf(tan), 0.2, 0.02, 2.6, '#f4efe0')
  }

  // buildings + trees along the road, per chapter style
  for (let d = 8; d < LENGTH - 8; d += 1) {
    const t = d / LENGTH, ch = CHAPTERS[chapterIndexAt(t)]
    pointAt(t, p); tangentAt(t, tan); rightOf(tan, r)
    const yaw = yawOf(tan)
    const edge = ROAD_W / 2 + SIDEWALK
    if (d % Math.max(2, Math.round(ch.spacing)) === 0 && ch.kind !== 'river' && !cleared(t)) {
      for (const side of [-1, 1]) {
        if (ch.kind === 'harbor' && rand() < 0.6) continue
        const w = 5 + rand() * 5, dep = 5 + rand() * 6
        const h = ch.h[0] + rand() * (ch.h[1] - ch.h[0])
        const off = edge + 3 + dep / 2 + rand() * 4
        place(buildings, p.x + r.x * side * off, h / 2, p.z + r.z * side * off, yaw, w, h, dep, ch.palette[Math.floor(rand() * ch.palette.length)])
        if (ch.kind === 'city' && h > 14 && rand() < 0.7) { // second row for depth
          const h2 = h * (0.6 + rand() * 0.7), o2 = off + 14 + rand() * 6
          place(buildings, p.x + r.x * side * o2, h2 / 2, p.z + r.z * side * o2, yaw, w + 2, h2, dep + 2, ch.palette[Math.floor(rand() * ch.palette.length)])
        }
      }
    }
    const treeEvery = ch.kind === 'hill' || ch.kind === 'palace' ? 4 : ch.kind === 'river' ? 0 : 8
    if (treeEvery && d % treeEvery === 0) {
      for (const side of [-1, 1]) {
        const off = edge - 0.6 + (ch.kind === 'hill' ? rand() * 16 : rand() * 1.2)
        const x = p.x + r.x * side * off, z = p.z + r.z * side * off, sc = 0.8 + rand() * 0.7
        place(trunks, x, 0.6 * sc, z, 0, sc, sc, sc, '#7a5a3c')
        place(crowns, x, 2.4 * sc, z, rand() * 3, sc, sc, sc, ch.crown)
      }
    }
    if (ch.kind === 'river' && d % 3 === 0) {
      for (const side of [-1, 1]) {
        const off = ROAD_W / 2 + 0.6
        place(posts, p.x + r.x * side * off, 0.55, p.z + r.z * side * off, yaw, 0.12, 1.1, 0.12, '#e8eef2')
      }
      if (d % 36 === 0) for (const side of [-1, 1]) place(buildings, p.x + r.x * side * (ROAD_W / 2 + 1.2), 8, p.z + r.z * side * (ROAD_W / 2 + 1.2), yaw, 1, 16, 1, '#dfe6ec')
    }
  }
  return { buildings, trunks, crowns, dashes, posts }
}

function Instanced({ list, geometry, roughness = 0.9, shadow = true }: { list: Inst[]; geometry: THREE.BufferGeometry; roughness?: number; shadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    list.forEach((it, i) => { ref.current.setMatrixAt(i, it.m); ref.current.setColorAt(i, it.c) })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [list])
  if (!list.length) return null
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, list.length]} castShadow={shadow} receiveShadow frustumCulled={false}>
      <meshStandardMaterial flatShading roughness={roughness} />
    </instancedMesh>
  )
}

function Signs() {
  const { t } = useTranslation('chapters')
  return <>
    {CHAPTERS.map((c, i) => {
      const pt = pointAt(c.start + 0.012), tan = tangentAt(c.start + 0.012), r = rightOf(tan)
      return (
        <group key={c.id} position={[pt.x + r.x * 9, 4.2, pt.z + r.z * 9]}>
          <Html transform distanceFactor={9} center rotation={[0, yawOf(tan) + Math.PI / 2 * 0 - 0.5, 0]} pointerEvents="none">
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
    trunk: new THREE.CylinderGeometry(0.14, 0.2, 1.2, 6),
    crown: new THREE.ConeGeometry(1.15, 2.8, 6),
    road: ribbon(-ROAD_W / 2, ROAD_W / 2, 0.02),
    walkL: ribbon(-ROAD_W / 2 - SIDEWALK, -ROAD_W / 2, 0.06),
    walkR: ribbon(ROAD_W / 2, ROAD_W / 2 + SIDEWALK, 0.06),
  }), [])
  return (
    <>
      <mesh geometry={geo.road} receiveShadow><meshStandardMaterial color="#3b3f49" roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={geo.walkL} receiveShadow><meshStandardMaterial color="#d8d2c6" roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={geo.walkR} receiveShadow><meshStandardMaterial color="#d8d2c6" roughness={1} side={THREE.DoubleSide} /></mesh>
      <Instanced list={data.dashes} geometry={geo.box} shadow={false} />
      <Instanced list={data.buildings} geometry={geo.box} />
      <Instanced list={data.trunks} geometry={geo.trunk} />
      <Instanced list={data.crowns} geometry={geo.crown} />
      <Instanced list={data.posts} geometry={geo.box} />
      <Landmarks />
      <Signs />
    </>
  )
}
