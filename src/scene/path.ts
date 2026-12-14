import * as THREE from 'three'

const pts = [
  [0, 0], [0, -70], [22, -140], [14, -220], [-26, -300], [-38, -380],
  [-12, -460], [28, -540], [34, -620], [10, -700], [0, -780],
].map(([x, z]) => new THREE.Vector3(x, 0, z))

export const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5)
export const LENGTH = curve.getLength()
export const UP = new THREE.Vector3(0, 1, 0)

export const pointAt = (t: number, out = new THREE.Vector3()) => curve.getPointAt(Math.min(1, Math.max(0, t)), out)
export const tangentAt = (t: number, out = new THREE.Vector3()) => curve.getTangentAt(Math.min(1, Math.max(0, t)), out).setY(0).normalize()
export const rightOf = (tan: THREE.Vector3, out = new THREE.Vector3()) => out.set(-tan.z, 0, tan.x)
export const yawOf = (tan: THREE.Vector3) => Math.atan2(-tan.x, -tan.z)
