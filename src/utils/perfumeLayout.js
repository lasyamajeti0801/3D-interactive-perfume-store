import { COLLECTIONS } from '../data/collections.js';
import { PERFUMES } from '../data/perfumes.js';

/**
 * Physical showroom coordinates for all 30 unique perfumes:
 * - Left Wall (x = -7.32): Floral (z=-5.2), Woody (z=-0.2), Fresh (z=4.8) -> 15 perfumes
 * - Right Wall (x = +7.32): Luxury (z=-5.2), Signature (z=-0.2), Exclusive (z=4.8) -> 15 perfumes
 *
 * Shelf geometry in each arch:
 * - Lower eye-level shelf (y = 1.24): 3 bottles spaced along Z
 * - Upper featured shelf (y = 1.98): 2 bottles spaced along Z
 */
export function getShelfPerfumePlacements() {
  const placements = [];

  for (const col of COLLECTIONS) {
    const colPerfumes = PERFUMES.filter((p) => p.collection === col.id);
    const isLeft = col.side === 'left';
    const xPos = isLeft ? -7.32 : 7.32;
    const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;

    // Positions relative to arch zCenter
    const slotOffsets = [
      { dz: -1.05, y: 1.24 }, // Shelf 1 left
      { dz: 0.0, y: 1.24 },   // Shelf 1 center
      { dz: 1.05, y: 1.24 },  // Shelf 1 right
      { dz: -0.62, y: 1.98 }, // Shelf 2 left
      { dz: 0.62, y: 1.98 },  // Shelf 2 right
    ];

    colPerfumes.forEach((perfume, i) => {
      const slot = slotOffsets[i];
      placements.push({
        key: `shelf-${perfume.id}`,
        perfume,
        position: [xPos, slot.y, col.zCenter + slot.dz],
        rotation: [0, rotY, 0],
        isFeaturedDuplicate: false,
      });
    });
  }

  return placements;
}

export const CENTER_ISLAND_PERFUME_IDS = [16, 17, 1, 6, 26, 30, 27, 11];

/**
 * Featured hero displays placed on the Central Circular Marble Island,
 * side marble pedestals, and rear VELORA wall hero niches.
 * Every bottle here maps directly to one of the 30 perfumes and is 100% clickable.
 */
export function getFeaturedDisplayPlacements() {
  // Pick signature highlights across all 6 collections
  const islandSpecs = [
    { id: 16, pos: [0, 1.18, 0.92], rotY: 0, scale: 1.28 },         // Royale (center front hero)
    { id: 17, pos: [-0.88, 1.05, 0.65], rotY: -0.5, scale: 1.15 }, // Imperial Gold
    { id: 1, pos: [0.88, 1.05, 0.65], rotY: 0.5, scale: 1.15 },    // Rose Bloom
    { id: 6, pos: [-1.12, 1.05, -0.35], rotY: -1.2, scale: 1.15 }, // Royal Oud
    { id: 26, pos: [1.12, 1.05, -0.35], rotY: 1.2, scale: 1.15 },  // Noir Intense
    { id: 30, pos: [0, 1.22, -0.2], rotY: 0, scale: 1.38 },        // Eternity (center crown)
    { id: 27, pos: [-0.65, 1.05, -1.05], rotY: -2.4, scale: 1.12 },// Crystal
    { id: 11, pos: [0.65, 1.05, -1.05], rotY: 2.4, scale: 1.12 },  // Ocean Breeze
  ];

  // Marble pedestals in front of left/right galleries (matching image 2 & clip 3)
  const pedestalSpecs = [
    { id: 4, pos: [-4.85, 0.96, -2.7], rotY: 0.8, scale: 1.15 },   // Orchid Essence (left back pedestal)
    { id: 13, pos: [-4.85, 0.96, 2.3], rotY: 0.6, scale: 1.15 },   // Citrus Glow (left front pedestal)
    { id: 19, pos: [4.85, 0.96, -2.7], rotY: -0.8, scale: 1.15 },  // Golden Elixir (right back pedestal)
    { id: 29, pos: [4.85, 0.96, 2.3], rotY: -0.6, scale: 1.15 },   // Passion (right front pedestal)
  ];

  // Rear flanking hero arch showcases (beside VELORA logo wall)
  const rearHeroSpecs = [
    { id: 2, pos: [-4.55, 1.25, -9.25], rotY: 0.12, scale: 1.22 }, // Jasmine Grace
    { id: 24, pos: [4.55, 1.25, -9.25], rotY: -0.12, scale: 1.22 }, // Infinity
  ];

  const byId = Object.fromEntries(PERFUMES.map((p) => [p.id, p]));

  return [...islandSpecs, ...pedestalSpecs, ...rearHeroSpecs].map(
    (spec, idx) => ({
      key: `featured-${idx}-${spec.id}`,
      perfume: byId[spec.id],
      position: spec.pos,
      rotation: [0, spec.rotY, 0],
      scaleMultiplier: spec.scale,
      isFeaturedDuplicate: true,
    })
  );
}
