import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { crankAngle } from './motion'
import { CRANK } from './PlaceholderBike'

const HIP = (s: number) => new THREE.Vector3(0.1 * s, 1.02, 0.28)
const SHOULDER = (s: number) => new THREE.Vector3(0.17 * s, 1.32, -0.04)
const GRIP = (s: number) => new THREE.Vector3(0.24 * s, 1.0, -0.5)
const Y = new THREE.Vector3(0, 1, 0)
const d = new THREE.Vector3()

function place(o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  d.subVectors(b, a); const len = d.length()
  o.position.copy(a).addScaledVector(d, 0.5)
  o.quaternion.setFromUnitVectors(Y, d.normalize())
  o.scale.set(1, len, 1)
}
const body = '#aeb4be', limb = '#8f97a3'

/** Neutral mannequin placeholder — NOT the final character (style is decided by the designer). */
export default function PlaceholderCharacter() {
  const legs = useRef<THREE.Mesh[]>([]), arms = useRef<THREE.Mesh[]>([]), pedals = useRef<THREE.Mesh[]>([])
  const ped = useRef(new THREE.Vector3())
  useFrame(() => {
    const a = crankAngle()
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? -1 : 1, ang = a + (i === 0 ? 0 : Math.PI)
      ped.current.set(0.16 * s, CRANK.y - Math.sin(ang) * 0.17, CRANK.z + Math.cos(ang) * 0.17)
      pedals.current[i].position.copy(ped.current)
      place(legs.current[i], HIP(s), ped.current)
      place(arms.current[i], SHOULDER(s), GRIP(s))
    }
  })
  return (
    <group>
      <mesh position={[0, 1.17, 0.12]} rotation={[-0.82, 0, 0]} castShadow><capsuleGeometry args={[0.15, 0.42, 4, 8]} /><meshStandardMaterial color={body} flatShading /></mesh>
      <mesh position={[0, 1.6, -0.12]} castShadow><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color={body} flatShading /></mesh>
      {[0, 1].map((i) => (
        <group key={i}>
          <mesh ref={(m) => { if (m) pedals.current[i] = m }} castShadow><boxGeometry args={[0.12, 0.03, 0.2]} /><meshStandardMaterial color="#2a2c31" /></mesh>
          <mesh ref={(m) => { if (m) legs.current[i] = m }} castShadow><cylinderGeometry args={[0.075, 0.075, 1, 8]} /><meshStandardMaterial color={limb} flatShading /></mesh>
          <mesh ref={(m) => { if (m) arms.current[i] = m }} castShadow><cylinderGeometry args={[0.05, 0.05, 1, 8]} /><meshStandardMaterial color={limb} flatShading /></mesh>
        </group>
      ))}
    </group>
  )
}
