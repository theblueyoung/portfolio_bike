import * as THREE from 'three'

/** Shared look: ONE facade material for every building so colour, light and glass read consistently across chapters. */
export const facadeUniforms = { uNight: { value: 0.28 }, uSky: { value: new THREE.Color('#9fbbd8') } }

const GLSL_HASH = /* glsl */ `
float hash21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
`

export function makeFacadeMaterial() {
  const m = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.82, metalness: 0.02 })
  m.customProgramCacheKey = () => 'facade-v1'
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = facadeUniforms.uNight
    sh.uniforms.uSky = facadeUniforms.uSky
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFW; varying vec3 vFN;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 fw = vec4(transformed, 1.0); vec3 fn = objectNormal;
        #ifdef USE_INSTANCING
          fw = instanceMatrix * fw; fn = mat3(instanceMatrix) * fn;
        #endif
        fw = modelMatrix * fw; vFW = fw.xyz; vFN = normalize(mat3(modelMatrix) * fn);`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vFW; varying vec3 vFN; uniform float uNight; uniform vec3 uSky;\n${GLSL_HASH}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 fn_ = normalize(vFN);
        float side_ = 1.0 - smoothstep(0.35, 0.65, abs(fn_.y));
        float win_ = 0.0; float lit_ = 0.0;
        if (side_ > 0.0) {
          vec3 td_ = normalize(vec3(-fn_.z, 0.0, fn_.x));
          vec2 uv_ = vec2(dot(vFW, td_) / 2.5, vFW.y / 3.3);
          vec2 cell_ = floor(uv_); vec2 f_ = fract(uv_);
          float ground_ = step(1.0, uv_.y);                       // ground floor stays solid (shopfront band)
          win_ = step(0.16, f_.x) * step(f_.x, 0.84) * step(0.2, f_.y) * step(f_.y, 0.8) * ground_ * side_;
          float id_ = hash21(cell_ + floor(vFW.xz * 0.37));
          lit_ = step(0.68, id_) * win_;
          vec3 glass_ = mix(vec3(0.15, 0.22, 0.32), uSky * 0.85, smoothstep(4.0, 90.0, vFW.y) * 0.55);
          glass_ *= 0.9 + 0.2 * id_;
          diffuseColor.rgb = mix(diffuseColor.rgb, glass_, win_ * 0.93);
          diffuseColor.rgb *= 0.97 - 0.05 * f_.y * (1.0 - win_);   // subtle floor-slab shading
        } else {
          diffuseColor.rgb *= 0.9;                                  // roofs a touch darker
        }
        diffuseColor.rgb *= mix(0.8, 1.0, smoothstep(0.0, 7.0, vFW.y)); // soft ground occlusion`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.76, 0.42) * lit_ * uNight * 1.1;`)
  }
  return m
}

let shared: THREE.MeshStandardMaterial | null = null
export const facadeMaterial = () => (shared ??= makeFacadeMaterial())

/** Plain stylised material cache (flat shaded, narrow palette) for props. */
const cache = new Map<string, THREE.MeshStandardMaterial>()
export function mat(color: string, o: { emissive?: string; ei?: number; rough?: number; metal?: number; polygon?: boolean } = {}) {
  const k = `${o.polygon ? 'p' : ''}${color}|${o.emissive ?? ''}|${o.ei ?? ''}|${o.rough ?? ''}|${o.metal ?? ''}`
  let m = cache.get(k)
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0.02, ...(o.polygon ? { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}), ...(o.emissive ? { emissive: o.emissive, emissiveIntensity: o.ei ?? 0.8 } : {}) })
    cache.set(k, m)
  }
  return m
}

/** The single sun used by the whole journey (late-afternoon, ahead-left). Same direction everywhere = consistent light & shadows. */
export const SUN_DIR = new THREE.Vector3(-0.52, 0.34, -0.78).normalize()
export const SUN_COLOR = new THREE.Color('#ffd9a8')

/** Ground material shared by every ground piece; colour is blended per chapter by Rig. */
export const groundMaterial = new THREE.MeshStandardMaterial({ color: '#b4c48a', roughness: 1 })
