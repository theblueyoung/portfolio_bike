import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { journey } from '../../store/journey'
import { MODELS } from '../../config/models'
import { pointAt, tangentAt, yawOf } from '../path'
import PlaceholderBike from './PlaceholderBike'
import PlaceholderCharacter from './PlaceholderCharacter'
import { lean } from './motion'
import { GlbBike, GlbCharacter, Safe, preloadModels } from './Glb'

preloadModels() // start fetching configured GLBs immediately (no-op while MODELS are null)

/**
 * Rider root: only places the group on the path. Models are children and swappable:
 * set paths in src/config/models.ts. Forward = -Z, origin = ground contact under the bike centre.
 */
export default function Rider() {
  const root = useRef<THREE.Group>(null!)
  const v = useRef({ p: new THREE.Vector3(), t: new THREE.Vector3() })
  useFrame(() => {
    pointAt(journey.current, v.current.p); tangentAt(journey.current, v.current.t)
    root.current.position.copy(v.current.p)
    root.current.rotation.y = yawOf(v.current.t)
    root.current.rotation.z = lean() // stopped stance: lean about the ground contact (0 while riding / on the intro shot)
  })
  return (
    <group ref={root}>
      {MODELS.bike
        ? <Safe fallback={<PlaceholderBike />}><Suspense fallback={<PlaceholderBike />}><GlbBike path={MODELS.bike} /></Suspense></Safe>
        : <PlaceholderBike />}
      {MODELS.character
        ? <Safe fallback={<PlaceholderCharacter />}><Suspense fallback={<PlaceholderCharacter />}><GlbCharacter path={MODELS.character} /></Suspense></Safe>
        : <PlaceholderCharacter />}
    </group>
  )
}
