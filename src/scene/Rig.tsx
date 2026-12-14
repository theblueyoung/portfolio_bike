import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { journey, useUi } from '../store/journey'
import { chapterIndexAt } from '../data/chapters'
import { envAt } from './env'
import { pointAt, tangentAt, UP } from './path'

/** Intro blend (1 = opening shot, 0 = ride camera), tweened by GSAP on Start. */
export const intro = { mix: 1 }

const V_MAX = 0.05 // progress/s  (~39 units/s on a ~780 unit path)
const FRICTION = 2.4 // 1/s exponential decay of velocity when input stops
const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

/**
 * 1) Physics: wheel impulses → velocity → position (friction = natural deceleration, reverse supported).
 * 2) Rear-follow camera: rigidly attached to the bike (no translation lag/jitter);
 *    only heading, distance and height are smoothed, so turns and speed changes never snap or shake.
 */
export default function Rig({ sun }: { sun: React.RefObject<THREE.DirectionalLight | null> }) {
  const { camera, scene } = useThree()
  const s = useMemo(() => ({
    p: new THREE.Vector3(), t: new THREE.Vector3(), st: new THREE.Vector3(0, 0, -1), up: new THREE.Vector3(),
    side: new THREE.Vector3(), pos: new THREE.Vector3(), look: new THREE.Vector3(),
    dist: 0, height: 0, fov: 52, speed: 0, ch: -1, init: false,
  }), [])
  const started = useUi((u) => u.started)

  useEffect(() => {
    if (!started) return
    const reduced = useUi.getState().reduced
    gsap.to(intro, { mix: 0, duration: reduced ? 0.01 : 2.2, ease: 'power3.inOut' })
  }, [started])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const { reduced } = useUi.getState()
    const vmax = reduced ? V_MAX * 0.6 : V_MAX

    // ---------- movement
    if (journey.fast) {
      // Skip Journey: ease toward target, ignore wheel physics
      const before = journey.current
      journey.current = reduced ? journey.target : journey.current + (journey.target - journey.current) * damp(2.2, dt)
      if (Math.abs(journey.target - journey.current) < 2e-4) { journey.current = journey.target; journey.fast = false }
      journey.velocity = (journey.current - before) / Math.max(dt, 1e-4)
      journey.impulse = 0
    } else {
      const take = journey.impulse * damp(10, dt) // spread impulse over a few frames: no velocity steps
      journey.impulse -= take
      let v = journey.velocity + take
      v = Math.max(-vmax, Math.min(vmax, v))
      v *= Math.exp(-(FRICTION + (Math.abs(v) < 0.004 ? 5 : 0)) * dt) // stronger friction on the tail → clean stop
      if (Math.abs(v) < 1e-4 && Math.abs(journey.impulse) < 1e-5) v = 0
      let pos = journey.current + v * dt
      if (pos <= 0) { pos = 0; if (v < 0) v = 0 } else if (pos >= 1) { pos = 1; if (v > 0) v = 0 }
      journey.current = pos; journey.velocity = v
    }
    if (!journey.fast) journey.target = journey.current

    // ---------- camera
    const tt = journey.current
    pointAt(tt, s.p); tangentAt(tt, s.t)
    const env = envAt(tt)
    if (!s.init) { s.st.copy(s.t); s.dist = env.dist; s.height = env.height; s.fov = env.fov; s.init = true }

    s.st.lerp(s.t, damp(reduced ? 8 : 3.2, dt)).normalize() // smoothed heading: gentle turns
    const speedN = Math.min(Math.abs(journey.velocity) / V_MAX, 1)
    s.speed += (speedN - s.speed) * damp(2, dt)
    const dist = env.dist + 0.9 + intro.mix * 1.6 + (reduced ? 0 : s.speed * 0.9)
    const height = env.height + intro.mix * 0.9
    s.dist += (dist - s.dist) * damp(3, dt)
    s.height += (height - s.height) * damp(3, dt)

    s.side.set(-s.st.z, 0, s.st.x).multiplyScalar(intro.mix * 2.2) // side offset only in the opening shot
    s.pos.copy(s.p).addScaledVector(s.st, -s.dist).addScaledVector(UP, s.height).add(s.side)
    s.look.copy(s.p).addScaledVector(s.st, 6.5).addScaledVector(UP, 1.15 - intro.mix * 0.2) // bike sits below centre
    camera.position.copy(s.pos)
    camera.lookAt(s.look)
    if (import.meta.env.DEV || location.search.includes('debug')) Object.assign(window as unknown as object, { __cam: camera, __scene: scene })

    const pc = camera as THREE.PerspectiveCamera
    s.fov += (env.fov + (reduced ? 0 : s.speed * 4) - s.fov) * damp(2.5, dt)
    pc.fov = s.fov; pc.updateProjectionMatrix()

    // ---------- environment
    ;(scene.background as THREE.Color).copy(env.sky)
    ;(scene.fog as THREE.Fog).color.copy(env.fog)
    const g = scene.getObjectByName('ground') as THREE.Mesh | undefined
    if (g) (g.material as THREE.MeshStandardMaterial).color.copy(env.ground)
    if (sun.current) {
      sun.current.position.set(s.p.x + 22, 34, s.p.z + 14)
      sun.current.target.position.copy(s.p); sun.current.target.updateMatrixWorld()
    }
    const ci = chapterIndexAt(tt + 0.012)
    if (ci !== s.ch) { s.ch = ci; useUi.getState().setChapter(ci) }
  }, -1)
  return null
}
