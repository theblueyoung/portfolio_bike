import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'

export interface InstItem { m: THREE.Matrix4; c: THREE.Color }
const _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler()
const Y = new THREE.Vector3(0, 1, 0)

/** transform builder: position, scale, yaw (about Y) and optional full rotation */
export function xf(x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, yaw = 0, rx = 0, rz = 0) {
  if (rx || rz) { _e.set(rx, yaw, rz); _q.setFromEuler(_e) } else _q.setFromAxisAngle(Y, yaw)
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz))
}
/** cylinder/box segment from a to b (geometry must be unit-height along Y) */
export function seg(a: THREE.Vector3, b: THREE.Vector3, thick: number) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length()
  _q.setFromUnitVectors(Y, d.clone().normalize())
  return new THREE.Matrix4().compose(a.clone().addScaledVector(d, 0.5), _q.clone(), new THREE.Vector3(thick, len, thick))
}

export default function Inst({ list, geometry, material, cast = true, receive = true }: { list: InstItem[]; geometry: THREE.BufferGeometry; material: THREE.Material; cast?: boolean; receive?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    if (!ref.current) return // empty list renders nothing
    list.forEach((it, i) => { ref.current.setMatrixAt(i, it.m); ref.current.setColorAt(i, it.c) })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [list])
  if (!list.length) return null
  return <instancedMesh ref={ref} args={[geometry, material, list.length]} castShadow={cast} receiveShadow={receive} frustumCulled={false} />
}
