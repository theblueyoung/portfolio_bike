import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { journey, useUi } from '../store/journey'
import { chapterIndexAt } from '../data/chapters'
import { envAt } from './env'
import { pointAt, tangentAt, UP } from './path'
import { INTRO } from '../config/intro'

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
    dir: new THREE.Vector3(), pos: new THREE.Vector3(), look: new THREE.Vector3(),
    dist: 0, height: 0, fov: 52, speed: 0, ch: -1, init: false,
  }), [])
  const started = useUi((u) => u.started)

  useEffect(() => {
    if (!started) return
    const reduced = useUi.getState().reduced
    gsap.to(intro, { mix: 0, duration: reduced ? 0.01 : INTRO.duration, ease: 'power2.inOut' })
  }, [started])

  useFrame((state, dtRaw) => {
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
    if (!s.init) { s.st.copy(s.t); s.dist = INTRO.dist; s.height = INTRO.height; s.fov = INTRO.fov; s.init = true }

    s.st.lerp(s.t, damp(reduced ? 8 : 3.2, dt)).normalize() // smoothed heading: gentle turns
    const speedN = Math.min(Math.abs(journey.velocity) / V_MAX, 1)
    s.speed += (speedN - s.speed) * damp(2, dt)
    const m = intro.mix // 1 = front-45° face shot, 0 = rear-follow
    const aspect = state.size.width / state.size.height
    const portrait = aspect < 1
    const introDist = INTRO.dist * (portrait ? INTRO.portraitDistScale : 1)
    const lerp = (a: number, b: number) => a + (b - a) * m
    const dist = lerp(env.dist + 0.9 + (reduced ? 0 : s.speed * 0.9), introDist)
    const height = lerp(env.height, INTRO.height)
    s.dist += (dist - s.dist) * damp(m > 0.001 ? 8 : 3, dt)
    s.height += (height - s.height) * damp(m > 0.001 ? 8 : 3, dt)

    // orbit around the bike: angle 0 = directly behind, (180° - frontAngle) = front-45°
    const orbit = INTRO.side * (Math.PI - (INTRO.frontAngleDeg * Math.PI) / 180) * m
    const idle = !started && !reduced ? Math.sin(performance.now() / 2600) * INTRO.drift : 0 // slow sway on the intro screen
    s.pos.copy(s.st).multiplyScalar(-s.dist).applyAxisAngle(UP, orbit + idle).add(s.p).addScaledVector(UP, s.height)
    s.look.copy(s.p).addScaledVector(s.st, lerp(6.5, INTRO.lookAhead)).addScaledVector(UP, lerp(env.look, INTRO.lookY)) // ride: bike sits below centre
    // intro: shift the subject toward the right third so the title copy on the left never covers the face (wide screens only)
    if (m > 0 && portrait) s.look.y -= 2 * s.dist * Math.tan((s.fov * Math.PI) / 360) * INTRO.portraitLift * m // phones: lift subject above the bottom copy
    if (m > 0 && aspect > 1.2) {
      const visW = 2 * s.dist * Math.tan((s.fov * Math.PI) / 360) * aspect
      s.dir.subVectors(s.look, s.pos).normalize(); s.dir.cross(UP).normalize()
      s.look.addScaledVector(s.dir, -visW * INTRO.shiftX * m)
    }
    camera.position.copy(s.pos)
    camera.lookAt(s.look)
    if (import.meta.env.DEV || location.search.includes('debug')) Object.assign(window as unknown as object, { __cam: camera, __scene: scene, __journey: journey })

    const pc = camera as THREE.PerspectiveCamera
    s.fov += (lerp(env.fov + (reduced ? 0 : s.speed * 4), INTRO.fov) - s.fov) * damp(4, dt)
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
