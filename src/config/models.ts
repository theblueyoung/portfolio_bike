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
  // 05 Perspective — replaces the tower on the Namsan hill (hill stays procedural). GLB stays 236 m real-scale; the SCENE scale is 0.45
  // (PM-approved, applies to this landmark only) and the slot origin sits at NAMSAN.hillY = 34 (hill top). Connect as { path: 'models/landmark_namsan_tower.glb', scale: 0.45 }.
  namsan_tower: { path: 'models/landmark_namsan_tower.glb', scale: 0.45 },
  geunjeongmun: { path: 'models/landmark_geunjeongmun.glb', scale: 1 },          // 07 Identity — gate spanning the road (road passes under y≈5)
  opera_house: { path: 'models/landmark_opera_house.glb', scale: 1 },           // 08 Beyond Borders — Sydney harbour
  myeongdong_cathedral: { path: 'models/landmark_myeongdong_cathedral.glb', scale: 1 },  // 06 Connection — placed beside the road (left)
  itaewon_shop: { path: 'models/landmark_itaewon_shop.glb', scale: 1 },          // 04 Diversity — shop module (replaces the shop row's first unit)
}
