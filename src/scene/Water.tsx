import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SUN_COLOR, SUN_DIR } from './materials'
import { skyUniforms } from './Sky'
import { RIVER } from './path'

const vert = /* glsl */ `
#include <fog_pars_vertex>
varying vec3 vW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`
const frag = /* glsl */ `
#include <fog_pars_fragment>
uniform vec2 uEdge; uniform float uTime; uniform vec3 uDeep, uShallow, uTop, uHorizon, uSun, uSunColor;
varying vec3 vW;
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec2 wave(vec2 p, vec2 dir, float k, float a, float sp){ return dir * a * k * cos(dot(p, dir) * k + uTime * sp); }
void main(){
  vec2 p = vW.xz;
  vec2 g = wave(p, normalize(vec2(1.0, 0.3)), 0.30, 0.05, 0.9)
         + wave(p, normalize(vec2(-0.4, 1.0)), 0.55, 0.035, 1.2)
         + wave(p, normalize(vec2(0.8, -0.6)), 1.25, 0.02, 1.7)
         + wave(p, normalize(vec2(-0.9, -0.2)), 2.6, 0.01, 2.3);
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 V = normalize(cameraPosition - vW);
  float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  vec3 R = reflect(-V, n);
  vec3 sky = mix(uHorizon, uTop, smoothstep(0.0, 0.55, R.y));
  vec3 body = mix(uDeep, uShallow, 0.35 + 0.35 * n.y);
  vec3 col = mix(body, sky, clamp(0.12 + fres * 0.95, 0.0, 1.0));
  float s = max(dot(R, uSun), 0.0);
  float sparkle = step(0.62, hash(floor(p * 2.2) + floor(uTime * 1.5))) ;      // tiny moving glints
  col += uSunColor * (pow(s, 380.0) * 6.0 + pow(s, 50.0) * 0.55 + pow(s, 14.0) * 0.12 + pow(s, 120.0) * sparkle * 1.4);
  float dEdge = min(vW.z - uEdge.x, uEdge.y - vW.z);                       // distance from the waterline of either bank
  col = mix(col, mix(uShallow * 1.15, col, 0.55), (1.0 - smoothstep(0.0, 14.0, dEdge)) * 0.7);   // shallow tint toward shore
  float foam = (1.0 - smoothstep(0.0, 1.6, dEdge)) * (0.55 + 0.45 * sin(vW.x * 0.9 + uTime * 1.4 + sin(vW.x * 0.23) * 3.0));
  col = mix(col, vec3(0.93, 0.95, 0.94), clamp(foam, 0.0, 1.0) * 0.8);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`
/** Stylised river: analytic waves, sky fresnel, sun glitter. One flat quad, no textures. */
export default function Water({ position, size }: { position: [number, number, number]; size: [number, number] }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uTime: { value: 0 }, uEdge: { value: new THREE.Vector2(RIVER.zNorth + 15, RIVER.zSouth - 15) }, uDeep: { value: new THREE.Color('#1f4a63') }, uShallow: { value: new THREE.Color('#3f8aa3') },
      uTop: skyUniforms.uTop, uHorizon: skyUniforms.uHorizon, uSun: { value: SUN_DIR }, uSunColor: { value: SUN_COLOR },
    }]),
    vertexShader: vert, fragmentShader: frag,
  }), [])
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime })
  return <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} material={mat}><planeGeometry args={size} /></mesh>
}
