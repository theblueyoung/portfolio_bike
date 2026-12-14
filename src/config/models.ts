/**
 * Swap placeholder models for real GLBs produced in the Local (Blender) session.
 * 1. Put optimized GLBs in `public/models/` (LFS) and set the paths below (relative to site root, no leading slash).
 * 2. Leave `null` to keep the neutral placeholder.
 * Node-name / orientation contract: docs/MODEL_CONTRACT.md
 */
export const MODELS: { bike: string | null; character: string | null } = {
  bike: null, // e.g. 'models/bike.glb'
  character: null, // e.g. 'models/character.glb'
}
export const WHEEL_RADIUS = 0.36 // meters in scene units; must match the bike GLB wheel radius

/**
 * Landmark GLB slots (Local → `public/models/landmark_*.glb`, ≤3 MB, ≤20k tris — enforced by `npm run check:models`).
 * null = keep the procedural placeholder in src/scene/Landmarks.tsx. Contract: origin = ground centre of the landmark,
 * forward = -Z, 1 unit = 1 m, no cameras/lights, meshopt/Draco ok. `scale` is an optional uniform multiplier for art-direction tuning.
 */
export const LANDMARKS: Record<'namsan_tower' | 'geunjeongmun' | 'opera_house' | 'myeongdong_cathedral' | 'itaewon_shop', { path: string; scale?: number } | null> = {
  namsan_tower: null,          // 05 Perspective — replaces the tower on the Namsan hill (hill stays procedural)
  geunjeongmun: null,          // 07 Identity — gate spanning the road (road passes under y≈5)
  opera_house: null,           // 08 Beyond Borders — Sydney harbour
  myeongdong_cathedral: null,  // 06 Connection — placed beside the road (left)
  itaewon_shop: null,          // 04 Diversity — shop module (replaces the shop row's first unit)
}
