import { Component, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { crankAngle, wheelAngle } from './motion'

const url = (p: string) => import.meta.env.BASE_URL + p
const shadows = (o: THREE.Object3D) => o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = false } })

/** Bike GLB: spins nodes named Wheel_F / Wheel_R / Crank (optional Pedal_L / Pedal_R stay level). */
export function GlbBike({ path }: { path: string }) {
  const { scene } = useGLTF(url(path))
  const obj = useMemo(() => { const c = scene.clone(true); shadows(c); return c }, [scene])
  const n = useMemo(() => ({ f: obj.getObjectByName('Wheel_F'), r: obj.getObjectByName('Wheel_R'), c: obj.getObjectByName('Crank'), pl: obj.getObjectByName('Pedal_L'), pr: obj.getObjectByName('Pedal_R') }), [obj])
  useFrame(() => {
    const w = wheelAngle(), c = crankAngle()
    if (n.f) n.f.rotation.x = w
    if (n.r) n.r.rotation.x = w
    if (n.c) n.c.rotation.x = c
    if (n.pl) n.pl.rotation.x = -c
    if (n.pr) n.pr.rotation.x = -c
  })
  return <primitive object={obj} />
}

/** Character GLB: if it has an animation clip, the first clip is scrubbed by pedal angle (one loop = one crank turn). */
export function GlbCharacter({ path }: { path: string }) {
  const { scene, animations } = useGLTF(url(path))
  const obj = useMemo(() => { const c = scene.clone(true); shadows(c); return c }, [scene])
  const group = useRef<THREE.Group>(null!)
  const { actions, names } = useAnimations(animations, group)
  useEffect(() => { const a = names[0] && actions[names[0]]; if (a) { a.play(); a.paused = true } }, [actions, names])
  useFrame(() => {
    const a = names[0] && actions[names[0]]
    if (!a) return
    const turns = crankAngle() / (Math.PI * 2)
    a.time = (((turns % 1) + 1) % 1) * a.getClip().duration
  })
  return <group ref={group}><primitive object={obj} /></group>
}

/** If a GLB fails to load, fall back to the placeholder instead of crashing the scene. */
export class Safe extends Component<{ fallback: ReactNode; children: ReactNode }, { err: boolean }> {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  componentDidCatch(e: unknown) { console.warn('[models] GLB failed, using placeholder', e) }
  render() { return this.state.err ? this.props.fallback : this.props.children }
}
