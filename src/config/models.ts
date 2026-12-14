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
