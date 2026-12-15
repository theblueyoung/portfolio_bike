import * as THREE from 'three'

/** Shared look: ONE facade material for every building so colour, light and glass read consistently across chapters. */
export const facadeUniforms = { uNight: { value: 0.28 }, uSky: { value: new THREE.Color('#9fbbd8') } }

const GLSL_HASH = /* glsl */ `
float hash21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
`

export function makeFacadeMaterial() {
  const m = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.82, metalness: 0.02 })
  m.customProgramCacheKey = () => 'facade-v2'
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
        float win_ = 0.0; float lit_ = 0.0; vec3 base_ = floor(diffuseColor.rgb * 40.0 + 0.5) / 40.0;   // per-building constant: quantised so interpolation jitter can't flip the hash per pixel
        if (side_ > 0.0) {
          vec3 td_ = normalize(vec3(-fn_.z, 0.0, fn_.x));
          // three facade modules, chosen per building from its instance colour: punched grid / ribbon bands / vertical strips
          float mod_ = floor(hash21(vec2(base_.r * 91.0, base_.b * 57.0)) * 3.0);
          float cw_ = mod_ < 0.5 ? 2.5 : (mod_ < 1.5 ? 5.0 : 2.1);
          vec2 uv_ = vec2(dot(vFW, td_) / cw_, vFW.y / 3.3);
          vec2 cell_ = floor(uv_); vec2 f_ = fract(uv_);
          float ground_ = step(1.0, uv_.y);                       // ground floor stays solid (shopfront band)
          vec2 xr_ = mod_ < 0.5 ? vec2(0.16, 0.84) : (mod_ < 1.5 ? vec2(0.02, 0.98) : vec2(0.2, 0.8));
          vec2 yr_ = mod_ < 0.5 ? vec2(0.2, 0.8) : (mod_ < 1.5 ? vec2(0.3, 0.72) : vec2(0.12, 0.9));
          win_ = step(xr_.x, f_.x) * step(f_.x, xr_.y) * step(yr_.x, f_.y) * step(f_.y, yr_.y) * ground_ * side_;
          float id_ = hash21(cell_ + floor(vFW.xz * 0.37));
          float cluster_ = hash21(floor(vec2(dot(vFW, td_) / 11.0, vFW.y / 13.0)) + 7.0);   // warm windows come in clusters, not uniformly
          // distance anti-aliasing: when a window cell shrinks below ~2 px, fade to its average coverage instead of shimmering
          float aa_ = smoothstep(0.22, 0.6, max(fwidth(uv_.x), fwidth(uv_.y)));
          float cov_ = (xr_.y - xr_.x) * (yr_.y - yr_.x) * ground_ * side_;
          win_ = mix(win_, cov_, aa_);
          lit_ = step(0.62, id_) * step(0.5, cluster_) * win_ * (1.0 - aa_);
          vec3 glass_ = mix(vec3(0.15, 0.22, 0.32), uSky * 0.85, smoothstep(4.0, 90.0, vFW.y) * 0.55);
          glass_ *= 0.9 + 0.2 * id_;
          diffuseColor.rgb = mix(diffuseColor.rgb, glass_, win_ * 0.93);
          if (uv_.y < 1.0) {                                       // ground-floor shopfronts: glazing + awning + door, so low-rise blocks aren't plain boxes
            float us_ = dot(vFW, td_) / 3.2; float sx_ = fract(us_); float sy_ = uv_.y; vec2 sc_ = vec2(floor(us_), 0.0);
            float sh_ = hash21(sc_ + floor(vFW.xz * 0.21));
            float saa_ = smoothstep(0.25, 0.7, fwidth(us_));
            float glaze_ = step(0.08, sx_) * step(sx_, 0.92) * step(0.1, sy_) * step(sy_, 0.6);
            float door_ = step(0.55, sh_) * step(0.38, sx_) * step(sx_, 0.62) * step(sy_, 0.6);
            float awn_ = step(0.64, sy_) * step(sy_, 0.84) * step(0.3, hash21(sc_ + 3.1));   // ~30 % of shopfronts have no awning
            float stripe_ = step(0.5, fract(us_ * (2.0 + floor(sh_ * 3.0))));
            vec3 awc_ = sh_ < 0.25 ? vec3(0.78, 0.25, 0.22) : (sh_ < 0.5 ? vec3(0.18, 0.45, 0.42) : (sh_ < 0.75 ? vec3(0.9, 0.65, 0.2) : vec3(0.3, 0.3, 0.5)));
            vec3 shop_ = diffuseColor.rgb;
            shop_ = mix(shop_, vec3(0.13, 0.17, 0.21), glaze_ * 0.9);
            shop_ = mix(shop_, vec3(0.2, 0.14, 0.1), door_);
            shop_ = mix(shop_, mix(awc_, awc_ * 1.25 + 0.12, stripe_), awn_);
            diffuseColor.rgb = mix(shop_, diffuseColor.rgb * 0.92, saa_);
          }
          diffuseColor.rgb *= 0.97 - 0.05 * f_.y * (1.0 - win_);   // subtle floor-slab shading
          diffuseColor.rgb *= 1.0 - 0.14 * step(0.45, fn_.x) * step(0.5, hash21(vec2(base_.g * 77.0, 3.0)));   // some buildings get a darker corner face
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
