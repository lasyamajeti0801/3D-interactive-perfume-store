/**
 * Showroom Collision & Boundary System
 * Uses smooth circle-vs-AABB and circle-vs-circle push-out resolution
 * so the visitor can glide naturally around the marble island, pedestals,
 * planters, and illuminated display shelves without clipping or snagging.
 */

export const SHOWROOM_BOUNDS = {
  minX: -6.42, // Leaves clearance in front of left shelves (at x=-7.32)
  maxX: 6.42,  // Leaves clearance in front of right shelves (at x=+7.32)
  minZ: -8.65, // Rear VELORA branding wall & planters
  maxZ: 9.65,  // Grand glass entrance doors
};

// Circular obstacles: { x, z, radius }
export const CIRCULAR_OBSTACLES = [
  // Central Circular Marble Island (at x=0, z=-0.2, visual radius ~2.25)
  { x: 0, z: -0.2, radius: 2.32 },
  // Left & Right decorative floral urns / planters near rear wall
  { x: -2.85, z: -8.7, radius: 0.72 },
  { x: 2.85, z: -8.7, radius: 0.72 },
];

// Rectangular AABB obstacles: { minX, maxX, minZ, maxZ }
export const BOX_OBSTACLES = [
  // Left marble display pedestals
  { minX: -5.45, maxX: -4.25, minZ: -3.28, maxZ: -2.12 },
  { minX: -5.45, maxX: -4.25, minZ: 1.72, maxZ: 2.88 },
  // Right marble display pedestals
  { minX: 4.25, maxX: 5.45, minZ: -3.28, maxZ: -2.12 },
  { minX: 4.25, maxX: 5.45, minZ: 1.72, maxZ: 2.88 },
  // Rear left & right hero vitrine bases
  { minX: -5.5, maxX: -3.6, minZ: -9.8, maxZ: -8.5 },
  { minX: 3.6, maxX: 5.5, minZ: -9.8, maxZ: -8.5 },
];

const PLAYER_RADIUS = 0.45;

/**
 * Resolves a proposed (x, z) visitor coordinate against all walls,
 * shelves, pedestals, and the central circular marble island.
 */
export function resolveShowroomCollision(x, z) {
  let nx = Math.max(SHOWROOM_BOUNDS.minX, Math.min(SHOWROOM_BOUNDS.maxX, x));
  let nz = Math.max(SHOWROOM_BOUNDS.minZ, Math.min(SHOWROOM_BOUNDS.maxZ, z));

  // Resolve against circular obstacles
  for (const obs of CIRCULAR_OBSTACLES) {
    const dx = nx - obs.x;
    const dz = nz - obs.z;
    const distSq = dx * dx + dz * dz;
    const minDist = obs.radius + PLAYER_RADIUS;

    if (distSq < minDist * minDist) {
      if (distSq < 0.000001) {
        nx = obs.x;
        nz = obs.z + minDist;
      } else {
        const dist = Math.sqrt(distSq);
        const push = (minDist - dist) / dist;
        nx += dx * push;
        nz += dz * push;
      }
    }
  }

  // Resolve against AABB furniture obstacles
  for (const box of BOX_OBSTACLES) {
    const closestX = Math.max(box.minX, Math.min(nx, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(nz, box.maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
      if (distSq > 0.00001) {
        const dist = Math.sqrt(distSq);
        const push = (PLAYER_RADIUS - dist) / dist;
        nx += dx * push;
        nz += dz * push;
      } else {
        // Inside box center fallback: push along shortest axis
        const toLeft = Math.abs(nx - box.minX);
        const toRight = Math.abs(box.maxX - nx);
        const toFront = Math.abs(box.maxZ - nz);
        const toBack = Math.abs(nz - box.minZ);
        const minEdge = Math.min(toLeft, toRight, toFront, toBack);
        if (minEdge === toLeft) nx = box.minX - PLAYER_RADIUS;
        else if (minEdge === toRight) nx = box.maxX + PLAYER_RADIUS;
        else if (minEdge === toBack) nz = box.minZ - PLAYER_RADIUS;
        else nz = box.maxZ + PLAYER_RADIUS;
      }
    }
  }

  // Re-clamp outer walls after obstacle push-out
  nx = Math.max(SHOWROOM_BOUNDS.minX, Math.min(SHOWROOM_BOUNDS.maxX, nx));
  nz = Math.max(SHOWROOM_BOUNDS.minZ, Math.min(SHOWROOM_BOUNDS.maxZ, nz));

  return [nx, nz];
}
