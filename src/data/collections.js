export const COLLECTIONS = [
  {
    id: 'floral',
    name: 'Floral Collection',
    shortName: 'Floral',
    side: 'left',
    archIndex: 0,
    zCenter: -5.2,
    subtitle: 'Luminous Petals & Botanical Poise',
    accentColor: '#E5989B',
    description:
      'Delicate hand-harvested blossoms distilled into radiant, velvety compositions celebrating timeless femininity and dawn-lit gardens.',
  },
  {
    id: 'woody',
    name: 'Woody Collection',
    shortName: 'Woody',
    side: 'left',
    archIndex: 1,
    zCenter: -0.2,
    subtitle: 'Sacred Resins & Aged Heartwood',
    accentColor: '#A67C52',
    description:
      'Rich, meditative blends anchored by aged oud, Mysore sandalwood, smoky cedar, and golden resinous warmth.',
  },
  {
    id: 'fresh',
    name: 'Fresh Collection',
    shortName: 'Fresh',
    side: 'left',
    archIndex: 2,
    zCenter: 4.8,
    subtitle: 'Coastal Breeze & Sunlit Citrus',
    accentColor: '#76B5C5',
    description:
      'Crisp Mediterranean bergamot, sea-spray minerals, and crushed botanical leaves crafted for effortless radiance.',
  },
  {
    id: 'luxury',
    name: 'Luxury Collection',
    shortName: 'Luxury',
    side: 'right',
    archIndex: 0,
    zCenter: -5.2,
    subtitle: 'Opulent Gold & Sovereign Craft',
    accentColor: '#D4AF37',
    description:
      'Velora’s haute parfumerie crown jewels—rare saffron, liquid amber, and 24-karat inspirations bottled for unforgettable presence.',
  },
  {
    id: 'signature',
    name: 'Signature Collection',
    shortName: 'Signature',
    side: 'right',
    archIndex: 1,
    zCenter: -0.2,
    subtitle: 'Iconic Maison Creations',
    accentColor: '#C9A256',
    description:
      'The defining olfactory signatures of House of Velora—harmonious, unmistakable, and tailored for modern elegance.',
  },
  {
    id: 'exclusive',
    name: 'Exclusive Collection',
    shortName: 'Exclusive',
    side: 'right',
    archIndex: 2,
    zCenter: 4.8,
    subtitle: 'Private Reserve & Rare Extrait',
    accentColor: '#8B5E83',
    description:
      'Small-batch private reserve extraits of extraordinary depth, mystery, and nocturnal sophistication.',
  },
];

export const COLLECTION_BY_ID = Object.fromEntries(
  COLLECTIONS.map((c) => [c.id, c])
);
