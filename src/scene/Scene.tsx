import { Suspense, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import World from './World'
import Rider from './rider/Rider'
import Rig from './Rig'
import { useUi } from '../store/journey'
import { QUALITY } from '../config/quality'

export default function Scene() {
  const sun = useRef<THREE.DirectionalLight>(null)
  const setReady = useUi((u) => u.setReady)
  return (
    <Canvas
      shadows
      dpr={QUALITY.dpr}
      camera={{ fov: 52, near: 0.1, far: 300, position: [0, 4, 8] }}
      gl={{ antialias: QUALITY.antialias, powerPreference: 'high-performance' }}
      onCreated={() => setReady()}
    >
      <color attach="background" args={['#f4dcbc']} />
      <fog attach="fog" args={['#f4dcbc', 30, QUALITY.fogFar]} />
      <hemisphereLight args={['#ffffff', '#b8a98c', 0.9]} />
      <directionalLight ref={sun} intensity={2.2} color="#fff1d6" castShadow shadow-mapSize={[QUALITY.shadowMap, QUALITY.shadowMap]} shadow-bias={-0.0004}
        shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={45} shadow-camera-bottom={-45} shadow-camera-near={1} shadow-camera-far={140} />
      <mesh name="ground" rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -380]} receiveShadow>
        <planeGeometry args={[1400, 1400]} /><meshStandardMaterial color="#b9c98a" roughness={1} />
      </mesh>
      <Suspense fallback={null}><World /><Rider /></Suspense>
      <Rig sun={sun} />
    </Canvas>
  )
}
