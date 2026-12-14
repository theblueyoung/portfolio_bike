import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { journey } from '../store/journey'
import { LENGTH, pointAt, tangentAt, yawOf } from './path'

const WHEEL_R = 0.36
const CRANK = new THREE.Vector3(0, 0.34, 0.1)
const HIP = (s: number) => new THREE.Vector3(0.1 * s, 0.92, 0.28)
const SHOULDER = (s: number) => new THREE.Vector3(0.17 * s, 1.34, -0.08)
const GRIP = (s: number) => new THREE.Vector3(0.24 * s, 1.0, -0.5)
const Y = new THREE.Vector3(0, 1, 0)

function place(o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  const d = new THREE.Vector3().subVectors(b, a)
  const len = d.length()
  o.position.copy(a).addScaledVector(d, 0.5)
  o.quaternion.setFromUnitVectors(Y, d.normalize())
  o.scale.set(1, len, 1)
}

const Limb = ({ r = 0.06, color, refObj }: { r?: number; color: string; refObj?: React.Ref<THREE.Mesh> }) => (
  <mesh ref={refObj} castShadow><cylinderGeometry args={[r, r, 1, 8]} /><meshStandardMaterial color={color} flatShading /></mesh>
)

export default function Rider() {
  const root = useRef<THREE.Group>(null!)
  const wheelF = useRef<THREE.Group>(null!)
  const wheelR = useRef<THREE.Group>(null!)
  const crank = useRef<THREE.Group>(null!)
  const legs = useRef<THREE.Mesh[]>([])
  const arms = useRef<THREE.Mesh[]>([])
  const pedals = useRef<THREE.Mesh[]>([])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3() }), [])

  useFrame(() => {
    const t = journey.current
    pointAt(t, tmp.p); tangentAt(t, tmp.t)
    root.current.position.copy(tmp.p)
    root.current.rotation.y = yawOf(tmp.t)

    const dist = t * LENGTH
    wheelF.current.rotation.x = wheelR.current.rotation.x = -dist / WHEEL_R
    const a = -dist * 0.9
    crank.current.rotation.x = a
    // legs follow the pedals
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? -1 : 1, ang = a + (i === 0 ? 0 : Math.PI)
      const ped = new THREE.Vector3(0.16 * s, CRANK.y + Math.sin(ang) * 0.17 * -1, CRANK.z + Math.cos(ang) * 0.17)
      pedals.current[i].position.copy(ped)
      place(legs.current[i], HIP(s), ped)
      place(arms.current[i], SHOULDER(s), GRIP(s))
    }
  })

  const frame = '#e9496d', skin = '#f1c7a6', cloth = '#2d3a5a', dark = '#222'
  return (
    <group ref={root}>
      {/* wheels */}
      {[{ r: wheelF, z: -0.62 }, { r: wheelR, z: 0.62 }].map((w, i) => (
        <group key={i} position={[0, WHEEL_R, w.z]}>
          <group ref={w.r}>
            <mesh rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[WHEEL_R - 0.03, 0.035, 6, 20]} /><meshStandardMaterial color={dark} flatShading /></mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}><cylinderGeometry args={[0.02, 0.02, 0.01, 6]} /><meshStandardMaterial color="#aaa" /></mesh>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} rotation={[(k * Math.PI) / 4, 0, 0]}><boxGeometry args={[0.012, WHEEL_R * 1.9, 0.012]} /><meshStandardMaterial color="#bbb" /></mesh>
            ))}
          </group>
        </group>
      ))}
      {/* frame */}
      <mesh position={[0, 0.62, 0.12]} rotation={[Math.PI / 2 - 0.2, 0, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 1.0, 6]} /><meshStandardMaterial color={frame} flatShading /></mesh>
      <mesh position={[0, 0.58, 0.34]} rotation={[0.3, 0, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.7, 6]} /><meshStandardMaterial color={frame} flatShading /></mesh>
      <mesh position={[0, 0.65, -0.52]} rotation={[-0.25, 0, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.7, 6]} /><meshStandardMaterial color={frame} flatShading /></mesh>
      <mesh position={[0, 1.0, -0.5]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.02, 0.02, 0.56, 6]} /><meshStandardMaterial color={dark} /></mesh>
      <mesh position={[0, 0.9, 0.3]} castShadow><boxGeometry args={[0.16, 0.05, 0.28]} /><meshStandardMaterial color={dark} /></mesh>
      <group ref={crank} position={[0, CRANK.y, CRANK.z]}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.3, 8]} /><meshStandardMaterial color="#999" /></mesh></group>
      {[0, 1].map((i) => <mesh key={i} ref={(m) => { if (m) pedals.current[i] = m }} castShadow><boxGeometry args={[0.12, 0.03, 0.2]} /><meshStandardMaterial color={dark} /></mesh>)}
      {/* rider (placeholder female character) */}
      <mesh position={[0, 1.1, 0.1]} rotation={[0.55, 0, 0]} castShadow><capsuleGeometry args={[0.15, 0.42, 4, 8]} /><meshStandardMaterial color="#f2c14e" flatShading /></mesh>
      <mesh position={[0, 1.55, -0.2]} castShadow><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color={skin} flatShading /></mesh>
      <mesh position={[0, 1.6, -0.14]} castShadow><sphereGeometry args={[0.165, 10, 8]} /><meshStandardMaterial color="#2a1d1a" flatShading /></mesh>
      <mesh position={[0, 1.42, 0.02]} rotation={[0.9, 0, 0]} castShadow><capsuleGeometry args={[0.05, 0.3, 3, 6]} /><meshStandardMaterial color="#2a1d1a" flatShading /></mesh>
      {[0, 1].map((i) => <group key={i}><Limb r={0.075} color={cloth} refObj={(m) => { if (m) legs.current[i] = m }} /><Limb r={0.05} color="#f2c14e" refObj={(m) => { if (m) arms.current[i] = m }} /></group>)}
    </group>
  )
}
