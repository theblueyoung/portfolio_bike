import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { journey, useUi } from '../store/journey'
import { chapterIndexAt } from '../data/chapters'
import { envAt } from './env'
import { pointAt, tangentAt, UP } from './path'

/** Scroll smoothing + third-person rear-follow camera + environment blending. */
export const intro = { mix: 1 }

export default function Rig({ sun }: { sun: React.RefObject<THREE.DirectionalLight | null> }) {
  const { camera, scene } = useThree()
  const s = useMemo(() => ({
    p: new THREE.Vector3(), t: new THREE.Vector3(), want: new THREE.Vector3(), look: new THREE.Vector3(),
    lookWant: new THREE.Vector3(), side: new THREE.Vector3(), init: false, prev: 0, ch: -1,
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
    // --- scroll smoothing: ease to target, stops naturally when input stops
    journey.target = Math.min(1, Math.max(0, journey.target))
    const k = journey.fast ? 9 : 4.2
    const before = journey.current
    journey.current = reduced && journey.fast ? journey.target : journey.current + (journey.target - journey.current) * (1 - Math.exp(-k * dt))
    if (Math.abs(journey.target - journey.current) < 1e-5) { journey.current = journey.target; journey.fast = false }
    journey.velocity = (journey.current - before) / Math.max(dt, 1e-4)

    const tt = journey.current
    pointAt(tt, s.p); tangentAt(tt, s.t)
    const env = envAt(tt)
    // soft sway: look ahead more while moving
    const speed = Math.min(Math.abs(journey.velocity) * 60, 1)
    const dist = env.dist + 0.9 + (reduced ? 0 : speed * 0.8) + intro.mix * 1.6
    const height = env.height + intro.mix * 0.9
    // camera sits behind & above; mild side offset only during the opening shot
    s.side.set(-s.t.z, 0, s.t.x).multiplyScalar(intro.mix * 2.2)
    s.want.copy(s.p).addScaledVector(s.t, -dist).addScaledVector(UP, height).add(s.side)
    // character lower than centre: look at a point ahead of and above the bike
    s.lookWant.copy(s.p).addScaledVector(s.t, 6.5).addScaledVector(UP, 1.15 - intro.mix * 0.2)
    if (!s.init) { camera.position.copy(s.want); s.look.copy(s.lookWant); s.init = true }
    const f = 1 - Math.exp(-(reduced ? 14 : 6) * dt)
    camera.position.lerp(s.want, f)
    s.look.lerp(s.lookWant, f)
    camera.lookAt(s.look)
    const pc = camera as THREE.PerspectiveCamera
    const fov = env.fov + (reduced ? 0 : speed * 5)
    pc.fov += (fov - pc.fov) * (1 - Math.exp(-4 * dt)); pc.updateProjectionMatrix()

    // environment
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
