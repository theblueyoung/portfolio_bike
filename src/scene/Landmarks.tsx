import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { pointAt, tangentAt, rightOf, yawOf, tAtZ } from './path'
import { useGLTF } from '@react-three/drei'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { Suspense } from 'react'
import { LANDMARKS } from '../config/models'
import { Safe } from './rider/Glb'

/**
 * Procedural placeholder landmarks per chapter (primitive geometry, shared materials).
 * Each is positioned by path progress `t` and lateral offset `off` (+ = right of travel). Replace with chapter GLBs later.
 */
const mats = new Map<string, THREE.MeshStandardMaterial>()
const mat = (color: string, emissive?: string) => {
  const k = color + (emissive ?? '')
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9, ...(emissive ? { emissive, emissiveIntensity: 0.7 } : {}) }))
  return mats.get(k)!
}
const Box = ({ p, s, c, e, r }: { p: [number, number, number]; s: [number, number, number]; c: string; e?: string; r?: [number, number, number] }) => (
  <mesh position={p} rotation={r} material={mat(c, e)} castShadow receiveShadow><boxGeometry args={s} /></mesh>
)

function At({ z, off = 0, children }: { z: number; off?: number; children: ReactNode }) {
  const [pos, yaw] = useMemo(() => {
    const t = tAtZ(z), p = pointAt(t), tan = tangentAt(t), r = rightOf(tan)
    return [[p.x + r.x * off, 0, p.z + r.z * off] as [number, number, number], yawOf(tan)] as const
  }, [z, off])
  return <group position={pos} rotation={[0, yaw, 0]}>{children}</group>
}

/** Landmark GLB slot: renders the GLB when configured (falls back to the procedural placeholder on null / load error). */
function LmGlb({ path, scale = 1 }: { path: string; scale?: number }) {
  const { scene } = useGLTF(import.meta.env.BASE_URL + path)
  const obj = useMemo(() => { const c = cloneSkinned(scene); c.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true } }); return c }, [scene])
  return <primitive object={obj} scale={scale} />
}
function Slot({ k, children }: { k: keyof typeof LANDMARKS; children: ReactNode }) {
  const cfg = LANDMARKS[k]
  if (!cfg) return <>{children}</>
  return <Safe fallback={<>{children}</>}><Suspense fallback={<>{children}</>}><LmGlb path={cfg.path} scale={cfg.scale} /></Suspense></Safe>
}

// local axes: +x = right of travel, -z = forward
const Apartments = () => (
  <>
    {[0, -18].map((z, i) => (
      <group key={i} position={[0, 0, z]}>
        <Box p={[0, 15, 0]} s={[8, 30, 14]} c="#e9dfcc" />
        {[6, 12, 18, 24].map((y) => <Box key={y} p={[-4.05, y, 0]} s={[0.15, 0.5, 14.1]} c="#c9b896" />)}
        <Box p={[0, 30.6, 0]} s={[5, 1.2, 8]} c="#b9ad94" />
        <Box p={[-4.1, 15, 0]} s={[0.2, 30, 3]} c="#9fb7c9" />
      </group>
    ))}
  </>
)
const School = () => (
  <>
    <Box p={[0, 4.5, 0]} s={[10, 9, 28]} c="#e2bd82" />
    <Box p={[-5.1, 5, 0]} s={[0.2, 6.5, 24]} c="#8fb4c8" />
    <Box p={[0, 9.4, 0]} s={[11, 0.8, 29]} c="#b5683f" />
    <mesh position={[-14, 5, 12]} material={mat('#cfcfcf')} castShadow><cylinderGeometry args={[0.12, 0.12, 10, 6]} /></mesh>
  </>
)
const Tower = ({ h = 70, w = 12, c = '#7f9fc4' }: { h?: number; w?: number; c?: string }) => (
  <>
    <Box p={[0, h / 2, 0]} s={[w, h, w]} c={c} />
    <Box p={[0, h + 3, 0]} s={[w * 0.7, 6, w * 0.7]} c="#a9c2dc" />
    <Box p={[0, h + 8, 0]} s={[0.5, 10, 0.5]} c="#dfe6ee" />
    {[0.3, 0.55, 0.8].map((f) => <Box key={f} p={[0, h * f, 0]} s={[w + 0.3, 0.6, w + 0.3]} c="#5f7ea3" />)}
  </>
)
const Arch = ({ r = 7.5, tube = 0.35, c = '#e8eef2' }: { r?: number; tube?: number; c?: string }) => (
  <mesh material={mat(c)} castShadow><torusGeometry args={[r, tube, 6, 28, Math.PI]} /></mesh>
)
const Shops = () => (
  <>
    {Array.from({ length: 9 }).map((_, i) => {
      const colors = ['#e86f5a', '#f2b84b', '#5aa9a3', '#8e6fc0', '#f2e2c4']
      const c = colors[i % colors.length]
      return (
        <group key={i} position={[0, 0, -i * 5.2]}>
          <Box p={[0, 2, 0]} s={[4, 4, 4.6]} c="#efe4d0" />
          <Box p={[-2.5, 3.2, 0]} s={[1.8, 0.18, 4.6]} c={c} r={[0, 0, 0.35]} />
          <Box p={[-2.05, 4.6, 0]} s={[0.1, 1.2, 3.4]} c={c} e={c} />
        </group>
      )
    })}
  </>
)
const NamsanTower = () => (
  <>
    <mesh position={[0, -3, 0]} scale={[85, 42, 85]} material={mat('#79a86f')} receiveShadow castShadow><sphereGeometry args={[1, 16, 10]} /></mesh>
    <group position={[0, 36, 0]}>
      <Slot k="namsan_tower">
      <mesh position={[0, 14, 0]} material={mat('#e6e2d8')} castShadow><cylinderGeometry args={[0.9, 1.6, 28, 10]} /></mesh>
      <mesh position={[0, 24, 0]} material={mat('#f1efe8')} castShadow><cylinderGeometry args={[4.2, 3, 2.4, 14]} /></mesh>
      <mesh position={[0, 26.4, 0]} material={mat('#bfd6e6')} castShadow><cylinderGeometry args={[3, 3, 1.4, 14]} /></mesh>
      <mesh position={[0, 35, 0]} material={mat('#e6e2d8')} castShadow><cylinderGeometry args={[0.15, 0.7, 15, 6]} /></mesh>
      </Slot>
    </group>
  </>
)
const Neon = () => (
  <>
    {Array.from({ length: 12 }).map((_, i) => {
      const colors = ['#ff4d6d', '#ffd23f', '#3ddc97', '#4cc9f0', '#b980f0']
      const c = colors[i % colors.length], z = -i * 4.5, side = i % 2 ? 1 : -1
      return <Box key={i} p={[side * 2.2, 4.5 + (i % 3) * 1.5, z]} s={[0.25, 2.6 + (i % 3), 1]} c={c} e={c} />
    })}
  </>
)
/** Gwanghwamun-style gate spanning the road: stone piers, red pavilion, double tiled roof. Road passes under y = 5. */
const Gate = () => (
  <>
    {[-1, 1].map((s) => <Box key={s} p={[s * 9.3, 2.5, 0]} s={[9.4, 5, 9]} c="#bdb8aa" />)}
    {[-1, 1].map((s) => <Box key={s + 'w'} p={[s * 26, 1.6, 0]} s={[25, 3.2, 3]} c="#cfc9ba" />)}
    <Box p={[0, 7.25, 0]} s={[32, 4.5, 7]} c="#a4403a" />
    {[-14, -9, -4.5, 4.5, 9, 14].map((x) => <Box key={x} p={[x, 7.25, 3.6]} s={[0.7, 4.5, 0.7]} c="#7c2c28" />)}
    <Box p={[0, 10.2, 0]} s={[38, 1.1, 11]} c="#3f4a52" />
    <Box p={[0, 12.2, 0]} s={[26, 2.6, 6]} c="#a4403a" />
    <Box p={[0, 14.1, 0]} s={[31, 1.1, 9]} c="#3f4a52" />
    <Box p={[0, 15.0, 0]} s={[14, 0.9, 5]} c="#2f383e" />
  </>
)
const Sails = () => (
  <>
    {[[0, 0, 11, 14, 7, -0.25], [11, 4, 9, 11, 6, -0.2], [-10, 6, 8, 9, 5, -0.15], [4, -7, 6, 7, 4, -0.2]].map(([x, z, sx, sy, sz, rot], i) => (
      <mesh key={i} position={[x, 0, z]} rotation={[0, 0.4, rot]} scale={[sx, sy, sz]} material={mat('#f6f3ec')} castShadow>
        <sphereGeometry args={[1, 14, 10, 0, Math.PI, 0, Math.PI / 2]} />
      </mesh>
    ))}
    <Box p={[2, 1.5, 0]} s={[34, 3, 18]} c="#d8d4c8" />
  </>
)
const Plaza = () => (
  <>
    <Box p={[0, 0.15, 0]} s={[22, 0.3, 22]} c="#e8e2d4" />
    <Box p={[0, 2.5, 0]} s={[1.2, 5, 1.2]} c="#f4f4f0" />
  </>
)

export default function Landmarks() {
  return (
    <>
      {/* 01 Roots — apartments + school */}
      <At z={-45} off={24}><Apartments /></At>
      <At z={-105} off={-22}><School /></At>
      {/* 02 Ambition — Gangnam towers */}
      <At z={-205} off={34}><Tower /></At>
      <At z={-250} off={-36}><Tower h={90} w={14} c="#6f86a3" /></At>
      <At z={-300} off={46}><Tower h={55} w={11} c="#9fb4cc" /></At>
      {/* 03 Change — hero section lives in HanRiver.tsx */}
      {/* 04 Diversity — Itaewon shop row */}
      <At z={-610} off={8.5}><Shops /></At>
      {/* 05 Perspective — Namsan + tower (world coordinates: also the skyline anchor seen from the bridge) */}
      <group position={[-120, 0, -830]}><NamsanTower /></group>
      {/* 06 Connection — Myeongdong neon */}
      <At z={-1000} off={8.5}><Neon /></At>
      <At z={-1045} off={-8.5}><Neon /></At>
      {/* 07 Identity — Gwanghwamun gate */}
      <At z={-1190}><Slot k="geunjeongmun"><Gate /></Slot></At>
      {/* 08 Beyond Borders — Sydney */}
      <At z={-1385} off={46}><Slot k="opera_house"><Sails /></Slot></At>
      {LANDMARKS.itaewon_shop && <At z={-640} off={8.5}><Slot k="itaewon_shop"><group /></Slot></At>}
      {LANDMARKS.myeongdong_cathedral && <At z={-1075} off={-30}><Slot k="myeongdong_cathedral"><group /></Slot></At>}
      {[-1425, -1455].map((z, i) => <At key={z} z={z}><Arch r={i ? 15 : 17} tube={i ? 0.9 : 1.4} c="#c9d3da" /></At>)}
      {/* 09 My Work */}
      <At z={-1570} off={16}><Plaza /></At>
    </>
  )
}
