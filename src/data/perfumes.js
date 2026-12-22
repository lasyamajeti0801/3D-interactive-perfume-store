/**
 * VELORA PERFUMES — 30-Product Master Fragrance Catalogue
 *
 * NOTE ON PRICING:
 * All INR prices listed below are configurable demo/sample catalogue prices
 * for showroom demonstration purposes and not verified commercial retail prices.
 */

export const PRICING_CONFIG = {
  currency: 'INR',
  symbol: '₹',
  isSamplePricing: true,
  disclaimer: 'Sample boutique prices shown for interactive demonstration.',
};

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getBottleBodyPath(shape) {
  switch (shape) {
    case 'amphora':
    case 'teardrop':
    case 'lotus-bud':
      return 'M84 86 C60 112 58 156 72 192 L128 192 C142 156 140 112 116 86 Z';
    case 'sphere-orb':
    case 'oval-cabochon':
      return 'M100 84 A54 54 0 1 0 100.1 84 Z';
    case 'tapered-obelisk':
    case 'twist-spire':
      return 'M80 86 L62 192 L138 192 L120 86 Z';
    case 'diamond-prism':
      return 'M100 82 L144 134 L126 192 L74 192 L56 134 Z';
    case 'crown-decanter':
    case 'chalice-crest':
      return 'M72 86 L128 86 L142 132 L128 192 L72 192 L58 132 Z';
    case 'arch-medallion':
      return 'M66 126 A34 42 0 0 1 134 126 L134 188 Q134 194 126 194 L74 194 Q66 194 66 188 Z';
    default:
      return 'M65 88 Q65 80 73 80 L127 80 Q135 80 135 88 L135 184 Q135 194 125 194 L75 194 Q65 194 65 184 Z';
  }
}

function getBottleCapSvg(capStyle, capColor) {
  switch (capStyle) {
    case 'sphere-gem':
    case 'dome-pearl':
      return `<circle cx="100" cy="48" r="17" fill="${capColor}" stroke="url(#gold)" stroke-width="1.6"/>`;
    case 'ring-halo':
      return `<circle cx="100" cy="46" r="16" fill="none" stroke="url(#gold)" stroke-width="5"/><circle cx="100" cy="46" r="8" fill="${capColor}" opacity="0.85"/>`;
    case 'faceted-crystal':
    case 'tapered-cone':
      return `<polygon points="100,26 120,62 80,62" fill="${capColor}" stroke="url(#gold)" stroke-width="1.5"/>`;
    case 'crown-filigree':
    case 'baroque-crest':
    case 'sculpted-petal':
      return `<path d="M76 64 L82 36 L94 48 L100 30 L106 48 L118 36 L124 64 Z" fill="${capColor}" stroke="url(#gold)" stroke-width="1.4"/>`;
    case 'flat-disc':
      return `<rect x="74" y="46" width="52" height="18" rx="9" fill="${capColor}" stroke="url(#gold)" stroke-width="1.5"/>`;
    default:
      return `<rect x="82" y="34" width="36" height="30" rx="6" fill="${capColor}" stroke="url(#gold)" stroke-width="1.5"/>`;
  }
}

/**
 * Generates an inline luxury SVG product portrait matching each bottle's
 * exact silhouette, glass tint, liquid hue, and gold emblem so cart items,
 * catalogue cards, and previews display bespoke visual artwork.
 */
function createBottleThumbnail({
  name,
  collection,
  liquidColor,
  glassTint,
  capColor,
  shape,
  capStyle,
  labelTheme,
}) {
  const title = escapeXml(name.toUpperCase());
  const col = escapeXml(collection.toUpperCase());
  const bodyPath = getBottleBodyPath(shape);
  const capSvg = getBottleCapSvg(capStyle, capColor);
  const isDarkLabel = labelTheme === 'champagne-dark';
  const labelBg = isDarkLabel ? '#1E160F' : '#FFFDF9';
  const labelTitleColor = isDarkLabel ? '#FAF0D6' : '#2E2217';
  const labelSubColor = isDarkLabel ? '#DFBE7E' : '#8C6723';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="65%">
        <stop offset="0%" stop-color="#FFFDF9"/>
        <stop offset="65%" stop-color="#F7ECDA"/>
        <stop offset="100%" stop-color="#EAD8BA"/>
      </radialGradient>
      <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${liquidColor}" stop-opacity="0.76"/>
        <stop offset="100%" stop-color="${liquidColor}" stop-opacity="0.98"/>
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F8E7B4"/>
        <stop offset="50%" stop-color="#C9A256"/>
        <stop offset="100%" stop-color="#8C6723"/>
      </linearGradient>
      <linearGradient id="shine" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="200" height="240" rx="16" fill="url(#bg)"/>
    <rect x="8" y="8" width="184" height="224" rx="12" fill="none" stroke="url(#gold)" stroke-width="1.2" opacity="0.65"/>
    <ellipse cx="100" cy="204" rx="46" ry="8" fill="#8C6723" opacity="0.18"/>
    <rect x="87" y="64" width="26" height="18" rx="3" fill="url(#gold)"/>
    ${capSvg}
    <path d="${bodyPath}" fill="${glassTint}" fill-opacity="0.45" stroke="url(#gold)" stroke-width="1.8"/>
    <path d="${bodyPath}" fill="url(#liq)" transform="translate(100,145) scale(0.86,0.78) translate(-100,-145)"/>
    <path d="M74 96 L86 96 L80 184 L70 184 Z" fill="url(#shine)"/>
    <rect x="70" y="118" width="60" height="44" rx="4" fill="${labelBg}" fill-opacity="0.95" stroke="url(#gold)" stroke-width="1.1"/>
    <text x="100" y="131" text-anchor="middle" font-family="Georgia,serif" font-size="6.2" letter-spacing="2" fill="${labelSubColor}">VELORA</text>
    <text x="100" y="144" text-anchor="middle" font-family="Georgia,serif" font-size="7.2" font-weight="bold" fill="${labelTitleColor}">${title}</text>
    <text x="100" y="155" text-anchor="middle" font-family="sans-serif" font-size="4.8" letter-spacing="1.2" fill="${labelSubColor}">${col}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const RAW_PERFUMES = [
  // ===================== COLLECTION 1: FLORAL (LEFT 1-5) =====================
  {
    id: 1,
    slug: 'rose-bloom',
    name: 'Rose Bloom',
    collection: 'floral',
    category: 'Floral Extrait',
    concentration: 'Extrait de Parfum',
    price50ml: 8400,
    price100ml: 12800,
    availability: 'In Stock',
    description:
      'Velvety Damask rose petals kissed by morning dew, wrapped in warm pink peppercorn and sheer white cashmere musk.',
    topNotes: ['Pink Pepper', 'Lychee Dew', 'Bergamot'],
    heartNotes: ['Damask Rose', 'Peony', 'Turkish Rose Otto'],
    baseNotes: ['White Musk', 'Cashmere Wood', 'Soft Amber'],
    design: {
      bodyShape: 'lotus-bud',
      capStyle: 'sculpted-petal',
      glassTint: '#FCE8EC',
      liquidColor: '#E88DA0',
      capColor: '#D4AF37',
      metalFinish: '#DFBE7E',
      labelTheme: 'ivory-gold',
      scale: [1.0, 1.04, 1.0],
    },
  },
  {
    id: 2,
    slug: 'jasmine-grace',
    name: 'Jasmine Grace',
    collection: 'floral',
    category: 'White Floral',
    concentration: 'Eau de Parfum',
    price50ml: 7900,
    price100ml: 11900,
    availability: 'In Stock',
    description:
      'Nocturnal Grasse jasmine grandiflorum illuminated by neroli blossom and creamy Mysore sandalwood.',
    topNotes: ['Neroli', 'Mandarin Zest', 'Green Pear'],
    heartNotes: ['Jasmine Grandiflorum', 'Tuberose', 'Orange Blossom'],
    baseNotes: ['Creamy Sandalwood', 'Benzoin', 'Silk Musk'],
    design: {
      bodyShape: 'amphora',
      capStyle: 'dome-pearl',
      glassTint: '#FFF9ED',
      liquidColor: '#F3D999',
      capColor: '#FAF3E3',
      metalFinish: '#D4AF37',
      labelTheme: 'pearl-gold',
      scale: [0.95, 1.12, 0.95],
    },
  },
  {
    id: 3,
    slug: 'lavender-mist',
    name: 'Lavender Mist',
    collection: 'floral',
    category: 'Aromatic Floral',
    concentration: 'Eau de Parfum',
    price50ml: 7600,
    price100ml: 11400,
    availability: 'In Stock',
    description:
      'High-altitude Provence lavender softened with iris butter, clary sage, and roasted tonka bean.',
    topNotes: ['Provence Lavender', 'Cardamom', 'Lemon Leaf'],
    heartNotes: ['Florentine Iris', 'Clary Sage', 'Violet Leaf'],
    baseNotes: ['Tonka Bean', 'White Cedar', 'Ambergris'],
    design: {
      bodyShape: 'fluted-column',
      capStyle: 'tall-cylinder',
      glassTint: '#EFE8FA',
      liquidColor: '#B39CD0',
      capColor: '#C9A256',
      metalFinish: '#C9A256',
      labelTheme: 'ivory-gold',
      scale: [0.92, 1.1, 0.92],
    },
  },
  {
    id: 4,
    slug: 'orchid-essence',
    name: 'Orchid Essence',
    collection: 'floral',
    category: 'Exotic Floral',
    concentration: 'Extrait de Parfum',
    price50ml: 9200,
    price100ml: 13900,
    availability: 'In Stock',
    description:
      'Rare black vanilla orchid entwined with velvet plum, ylang-ylang, and molten golden labdanum.',
    topNotes: ['Black Plum', 'Mandarin', 'Saffron Mist'],
    heartNotes: ['Black Orchid', 'Ylang-Ylang', 'Night Jasmine'],
    baseNotes: ['Madagascar Vanilla', 'Labdanum', 'Patchouli'],
    design: {
      bodyShape: 'teardrop',
      capStyle: 'sphere-gem',
      glassTint: '#F5E4F0',
      liquidColor: '#B86B9E',
      capColor: '#D4AF37',
      metalFinish: '#E5C77D',
      labelTheme: 'champagne-dark',
      scale: [1.02, 1.08, 0.92],
    },
  },
  {
    id: 5,
    slug: 'floral-dream',
    name: 'Floral Dream',
    collection: 'floral',
    category: 'Powdery Floral',
    concentration: 'Eau de Parfum',
    price50ml: 8100,
    price100ml: 12200,
    availability: 'In Stock',
    description:
      'A sunlit tapestry of magnolia, cherry blossom, and heliotrope resting on cloud-soft ambrette seed.',
    topNotes: ['White Peach', 'Magnolia Bud', 'Grapefruit'],
    heartNotes: ['Cherry Blossom', 'Heliotrope', 'May Rose'],
    baseNotes: ['Ambrette Seed', 'Blonde Woods', 'Vanilla Cloud'],
    design: {
      bodyShape: 'oval-cabochon',
      capStyle: 'ring-halo',
      glassTint: '#FFF0EA',
      liquidColor: '#F2B5A7',
      capColor: '#DFBE7E',
      metalFinish: '#DFBE7E',
      labelTheme: 'ivory-gold',
      scale: [1.08, 0.98, 0.85],
    },
  },

  // ===================== COLLECTION 2: WOODY (LEFT 6-10) =====================
  {
    id: 6,
    slug: 'royal-oud',
    name: 'Royal Oud',
    collection: 'woody',
    category: 'Woody Oriental',
    concentration: 'Extrait de Parfum',
    price50ml: 11500,
    price100ml: 17200,
    availability: 'In Stock',
    description:
      'Majestic aged Assam oud tempered by spiced saffron, smoked incense, and royal rosewood.',
    topNotes: ['Saffron', 'Nutmeg', 'Pink Pepper'],
    heartNotes: ['Aged Assam Oud', 'Rosewood', 'Cypriol'],
    baseNotes: ['Frankincense', 'Leather Accord', 'Dark Amber'],
    design: {
      bodyShape: 'crown-decanter',
      capStyle: 'crown-filigree',
      glassTint: '#F5E7CE',
      liquidColor: '#7B481C',
      capColor: '#D4AF37',
      metalFinish: '#D4AF37',
      labelTheme: 'champagne-dark',
      scale: [1.08, 1.02, 0.95],
    },
  },
  {
    id: 7,
    slug: 'cedar-noir',
    name: 'Cedar Noir',
    collection: 'woody',
    category: 'Smoky Woody',
    concentration: 'Eau de Parfum',
    price50ml: 8900,
    price100ml: 13400,
    availability: 'In Stock',
    description:
      'Atlas cedarwood seared with black cardamom, crushed juniper berry, and velvety vetiver root.',
    topNotes: ['Black Cardamom', 'Juniper Berry', 'Elemi'],
    heartNotes: ['Atlas Cedar', 'Cypress', 'Smoked Tea'],
    baseNotes: ['Haitian Vetiver', 'Guaiac Wood', 'Oakmoss'],
    design: {
      bodyShape: 'tapered-obelisk',
      capStyle: 'beveled-cube',
      glassTint: '#E5DDD3',
      liquidColor: '#594230',
      capColor: '#2E2217',
      metalFinish: '#C9A256',
      labelTheme: 'champagne-dark',
      scale: [0.95, 1.15, 0.95],
    },
  },
  {
    id: 8,
    slug: 'sandalwood-reserve',
    name: 'Sandalwood Reserve',
    collection: 'woody',
    category: 'Creamy Woody',
    concentration: 'Extrait de Parfum',
    price50ml: 9800,
    price100ml: 14800,
    availability: 'In Stock',
    description:
      'Rare aged Mysore sandalwood infused with steamed cardamom milk, iris root, and golden benzoin.',
    topNotes: ['Green Cardamom', 'Carrot Seed', 'Coriander'],
    heartNotes: ['Mysore Sandalwood', 'Orris Butter', 'Fig Milk'],
    baseNotes: ['Siam Benzoin', 'Tonka', 'Cedar Heart'],
    design: {
      bodyShape: 'pillow-flask',
      capStyle: 'flat-disc',
      glassTint: '#F9EFE0',
      liquidColor: '#C89253',
      capColor: '#8C6723',
      metalFinish: '#D4AF37',
      labelTheme: 'ivory-gold',
      scale: [1.05, 0.96, 0.88],
    },
  },
  {
    id: 9,
    slug: 'amber-woods',
    name: 'Amber Woods',
    collection: 'woody',
    category: 'Resinous Woody',
    concentration: 'Eau de Parfum',
    price50ml: 9100,
    price100ml: 13600,
    availability: 'In Stock',
    description:
      'Sun-warmed Baltic amber resin melted over dry hinoki wood, cinnamon bark, and smoked vanilla.',
    topNotes: ['Cinnamon Bark', 'Bitter Orange', 'Clove'],
    heartNotes: ['Baltic Amber', 'Hinoki Wood', 'Myrrh'],
    baseNotes: ['Smoked Vanilla', 'Patchouli Leaf', 'Labdanum'],
    design: {
      bodyShape: 'emerald-cut',
      capStyle: 'stepped-pagoda',
      glassTint: '#FBECD7',
      liquidColor: '#B86220',
      capColor: '#B08738',
      metalFinish: '#DFBE7E',
      labelTheme: 'ivory-gold',
      scale: [1.0, 1.04, 0.88],
    },
  },
  {
    id: 10,
    slug: 'vetiver-elite',
    name: 'Vetiver Elite',
    collection: 'woody',
    category: 'Earthy Woody',
    concentration: 'Eau de Parfum',
    price50ml: 8600,
    price100ml: 12900,
    availability: 'In Stock',
    description:
      'Crisp Haitian and Bourbon vetivers layered with bitter grapefruit rind, nutmeg, and dry oak.',
    topNotes: ['Grapefruit Rind', 'Bergamot', 'Nutmeg'],
    heartNotes: ['Bourbon Vetiver', 'Geranium', 'Sage'],
    baseNotes: ['Haitian Vetiver', 'Aged Oak', 'Clean Musk'],
    design: {
      bodyShape: 'double-step',
      capStyle: 'tapered-cone',
      glassTint: '#EDF2E6',
      liquidColor: '#7E8F5B',
      capColor: '#C9A256',
      metalFinish: '#C9A256',
      labelTheme: 'ivory-gold',
      scale: [0.96, 1.08, 0.92],
    },
  },

  // ===================== COLLECTION 3: FRESH (LEFT 11-15) =====================
  {
    id: 11,
    slug: 'ocean-breeze',
    name: 'Ocean Breeze',
    collection: 'fresh',
    category: 'Marine Aquatic',
    concentration: 'Eau de Parfum',
    price50ml: 7200,
    price100ml: 10800,
    availability: 'In Stock',
    description:
      'Crystalline coastal spray over sun-bleached driftwood, Sicilian lemon, and white sea salt.',
    topNotes: ['Sea Salt', 'Sicilian Lemon', 'Ozone Accord'],
    heartNotes: ['White Sage', 'Water Lily', 'Driftwood'],
    baseNotes: ['Mineral Ambergris', 'Cedar Mist', 'Sheer Musk'],
    design: {
      bodyShape: 'oval-cabochon',
      capStyle: 'dome-pearl',
      glassTint: '#E5F5FA',
      liquidColor: '#7EC4D9',
      capColor: '#E5ECEE',
      metalFinish: '#DFBE7E',
      labelTheme: 'pearl-gold',
      scale: [1.04, 1.0, 0.84],
    },
  },
  {
    id: 12,
    slug: 'aqua-marine',
    name: 'Aqua Marine',
    collection: 'fresh',
    category: 'Mineral Fresh',
    concentration: 'Eau de Parfum',
    price50ml: 7500,
    price100ml: 11200,
    availability: 'In Stock',
    description:
      'Deep turquoise lagoon water infused with crushed petitgrain, marine algae, and cool white cedar.',
    topNotes: ['Petitgrain', 'Mandarin', 'Crushed Ice'],
    heartNotes: ['Blue Lotus', 'Posidonia', 'Rosemary'],
    baseNotes: ['White Cedar', 'Ambergris', 'Vetiver'],
    design: {
      bodyShape: 'diamond-prism',
      capStyle: 'faceted-crystal',
      glassTint: '#DFF6F2',
      liquidColor: '#3BA99C',
      capColor: '#D4F0EC',
      metalFinish: '#D4AF37',
      labelTheme: 'pearl-gold',
      scale: [1.0, 1.05, 1.0],
    },
  },
  {
    id: 13,
    slug: 'citrus-glow',
    name: 'Citrus Glow',
    collection: 'fresh',
    category: 'Sparkling Citrus',
    concentration: 'Eau de Parfum',
    price50ml: 7400,
    price100ml: 11100,
    availability: 'In Stock',
    description:
      'Sun-drenched Amalfi citron, blood orange, and sparkling yuzu lifted by white neroli and ginger.',
    topNotes: ['Amalfi Citron', 'Blood Orange', 'Yuzu'],
    heartNotes: ['Fresh Ginger', 'Neroli', 'Verbena'],
    baseNotes: ['Solar Musk', 'White Amber', 'Vetiver'],
    design: {
      bodyShape: 'sphere-orb',
      capStyle: 'ring-halo',
      glassTint: '#FFF6D8',
      liquidColor: '#F3B73F',
      capColor: '#D4AF37',
      metalFinish: '#E5C77D',
      labelTheme: 'ivory-gold',
      scale: [1.02, 1.0, 1.02],
    },
  },
  {
    id: 14,
    slug: 'mint-fresh',
    name: 'Mint Fresh',
    collection: 'fresh',
    category: 'Green Aromatic',
    concentration: 'Eau de Parfum',
    price50ml: 7100,
    price100ml: 10600,
    availability: 'In Stock',
    description:
      'Crushed garden spearmint, iced green tea, and crisp lime zest anchored by translucent bamboo.',
    topNotes: ['Crushed Spearmint', 'Kaffir Lime', 'Basil'],
    heartNotes: ['Matcha Tea', 'Cucumber Dew', 'Jasmine Tea'],
    baseNotes: ['Bamboo Wood', 'Vetiver', 'Clean Musk'],
    design: {
      bodyShape: 'fluted-column',
      capStyle: 'flat-disc',
      glassTint: '#E8F7EC',
      liquidColor: '#69BF8E',
      capColor: '#C9A256',
      metalFinish: '#C9A256',
      labelTheme: 'ivory-gold',
      scale: [0.9, 1.12, 0.9],
    },
  },
  {
    id: 15,
    slug: 'blue-horizon',
    name: 'Blue Horizon',
    collection: 'fresh',
    category: 'Crisp Fougère',
    concentration: 'Eau de Parfum',
    price50ml: 7800,
    price100ml: 11700,
    availability: 'In Stock',
    description:
      'Endless azure sky captured in Calabrian bergamot, lavender mist, violet leaf, and cool ambroxan.',
    topNotes: ['Calabrian Bergamot', 'Grapefruit', 'Sea Mist'],
    heartNotes: ['Blue Lavender', 'Violet Leaf', 'Geranium'],
    baseNotes: ['Ambroxan', 'Cashmere Cedar', 'White Patchouli'],
    design: {
      bodyShape: 'arch-medallion',
      capStyle: 'beveled-cube',
      glassTint: '#E6EFFA',
      liquidColor: '#4E82C4',
      capColor: '#C9A256',
      metalFinish: '#DFBE7E',
      labelTheme: 'pearl-gold',
      scale: [1.0, 1.06, 0.88],
    },
  },

  // ===================== COLLECTION 4: LUXURY (RIGHT 16-20) =====================
  {
    id: 16,
    slug: 'royale',
    name: 'Royale',
    collection: 'luxury',
    category: 'Imperial Amber Floral',
    concentration: 'Extrait de Parfum',
    price50ml: 12400,
    price100ml: 18500,
    availability: 'In Stock',
    description:
      'Sovereign Turkish rose, gilded saffron threads, and royal honeycomb wrapped in velvety ambergris.',
    topNotes: ['Royal Saffron', 'Bergamot', 'Apricot Nectar'],
    heartNotes: ['Turkish Rose', 'Orris Pallida', 'Honeycomb'],
    baseNotes: ['Ambergris', 'Sandalwood', '24K Musk Accord'],
    design: {
      bodyShape: 'crown-decanter',
      capStyle: 'crown-filigree',
      glassTint: '#FDF3DB',
      liquidColor: '#D4A036',
      capColor: '#E5C77D',
      metalFinish: '#E5C77D',
      labelTheme: 'ivory-gold',
      scale: [1.1, 1.05, 0.96],
    },
  },
  {
    id: 17,
    slug: 'imperial-gold',
    name: 'Imperial Gold',
    collection: 'luxury',
    category: 'Spiced Gold Oriental',
    concentration: 'Extrait de Parfum',
    price50ml: 13200,
    price100ml: 19800,
    availability: 'In Stock',
    description:
      'Molten gold captured in cardamom, caramelized amber, aged cognac wood, and Madagascar vanilla.',
    topNotes: ['Gold Cardamom', 'Mandarin Peel', 'Cinnamon'],
    heartNotes: ['Liquid Amber', 'Cistus', 'Ylang-Ylang'],
    baseNotes: ['Cognac Oak', 'Vanilla Absolute', 'Benzoin'],
    design: {
      bodyShape: 'emerald-cut',
      capStyle: 'baroque-crest',
      glassTint: '#FBF0D0',
      liquidColor: '#C89228',
      capColor: '#D4AF37',
      metalFinish: '#D4AF37',
      labelTheme: 'champagne-dark',
      scale: [1.04, 1.08, 0.92],
    },
  },
  {
    id: 18,
    slug: 'velvet-luxe',
    name: 'Velvet Luxe',
    collection: 'luxury',
    category: 'Velvet Gourmand Floral',
    concentration: 'Extrait de Parfum',
    price50ml: 11800,
    price100ml: 17600,
    availability: 'In Stock',
    description:
      'Sumptuous crimson velvet rose infused with dark cherry, roasted praline, and creamy suede.',
    topNotes: ['Dark Cherry', 'Saffron', 'Pink Pepper'],
    heartNotes: ['Velvet Rose', 'Jasmine Sambac', 'Praline'],
    baseNotes: ['White Suede', 'Tonka Bean', 'Patchouli'],
    design: {
      bodyShape: 'pillow-flask',
      capStyle: 'sphere-gem',
      glassTint: '#F8E3E8',
      liquidColor: '#9C2D41',
      capColor: '#D4AF37',
      metalFinish: '#D4AF37',
      labelTheme: 'champagne-dark',
      scale: [1.08, 0.98, 0.9],
    },
  },
  {
    id: 19,
    slug: 'golden-elixir',
    name: 'Golden Elixir',
    collection: 'luxury',
    category: 'Elixir Oriental',
    concentration: 'Extrait de Parfum',
    price50ml: 12900,
    price100ml: 19200,
    availability: 'Limited Reserve',
    description:
      'An intoxicating potion of golden myrrh, wild honey, white truffle, and luminous solar jasmine.',
    topNotes: ['Wild Honey', 'Bergamot', 'Ginger Blossom'],
    heartNotes: ['Solar Jasmine', 'Golden Myrrh', 'Osmanthus'],
    baseNotes: ['Amber Resin', 'Labdanum', 'Creamy Oud'],
    design: {
      bodyShape: 'amphora',
      capStyle: 'tall-cylinder',
      glassTint: '#FDF1D6',
      liquidColor: '#DFA02B',
      capColor: '#C9A256',
      metalFinish: '#E5C77D',
      labelTheme: 'ivory-gold',
      scale: [0.96, 1.16, 0.96],
    },
  },
  {
    id: 20,
    slug: 'elegance',
    name: 'Elegance',
    collection: 'luxury',
    category: 'Chypre Haute Couture',
    concentration: 'Extrait de Parfum',
    price50ml: 11200,
    price100ml: 16800,
    availability: 'In Stock',
    description:
      'Tailored Parisian grace in Florentine iris, Centifolia rose, oakmoss, and silky white amber.',
    topNotes: ['Bergamot', 'Aldehydes', 'White Pear'],
    heartNotes: ['Centifolia Rose', 'Florentine Iris', 'Lily'],
    baseNotes: ['Oakmoss', 'White Amber', 'Vetiver'],
    design: {
      bodyShape: 'double-step',
      capStyle: 'faceted-crystal',
      glassTint: '#FCF7EC',
      liquidColor: '#E5C58B',
      capColor: '#FAF3E3',
      metalFinish: '#DFBE7E',
      labelTheme: 'ivory-gold',
      scale: [0.98, 1.1, 0.9],
    },
  },

  // ===================== COLLECTION 5: SIGNATURE (RIGHT 21-25) =====================
  {
    id: 21,
    slug: 'desire',
    name: 'Desire',
    collection: 'signature',
    category: 'Sensual Floral Amber',
    concentration: 'Eau de Parfum',
    price50ml: 9600,
    price100ml: 14400,
    availability: 'In Stock',
    description:
      'Magnetic passionfruit nectar, crimson hibiscus, and whipped vanilla bourbon over warm skin musk.',
    topNotes: ['Blood Mandarin', 'Passionfruit', 'Red Currant'],
    heartNotes: ['Crimson Hibiscus', 'Night Tuberose', 'Rose'],
    baseNotes: ['Vanilla Bourbon', 'Amber Musk', 'Sandalwood'],
    design: {
      bodyShape: 'chalice-crest',
      capStyle: 'sculpted-petal',
      glassTint: '#FAE6E6',
      liquidColor: '#C44558',
      capColor: '#D4AF37',
      metalFinish: '#D4AF37',
      labelTheme: 'champagne-dark',
      scale: [1.02, 1.06, 0.92],
    },
  },
  {
    id: 22,
    slug: 'enigma',
    name: 'Enigma',
    collection: 'signature',
    category: 'Velvet Spice',
    concentration: 'Extrait de Parfum',
    price50ml: 10400,
    price100ml: 15600,
    availability: 'In Stock',
    description:
      'Intoxicating black tea, heliotrope, aged cognac, and smoky tobacco leaf in hypnotic balance.',
    topNotes: ['Black Pepper', 'Bergamot', 'Neroli'],
    heartNotes: ['Smoked Black Tea', 'Heliotrope', 'Cognac'],
    baseNotes: ['Tobacco Leaf', 'Benzoin', 'Dark Vanilla'],
    design: {
      bodyShape: 'twist-spire',
      capStyle: 'tapered-cone',
      glassTint: '#EAE3F0',
      liquidColor: '#69477A',
      capColor: '#C9A256',
      metalFinish: '#C9A256',
      labelTheme: 'champagne-dark',
      scale: [0.96, 1.14, 0.96],
    },
  },
  {
    id: 23,
    slug: 'pure-essence',
    name: 'Pure Essence',
    collection: 'signature',
    category: 'Luminous Skin Musk',
    concentration: 'Eau de Parfum',
    price50ml: 9200,
    price100ml: 13800,
    availability: 'In Stock',
    description:
      'Radiant white cotton blossom, iris pallida, and sunlit mineral musk—effortless second-skin luxury.',
    topNotes: ['White Aldehydes', 'Bergamot', 'Angelica'],
    heartNotes: ['Cotton Blossom', 'White Iris', 'Peony'],
    baseNotes: ['Clean Skin Musk', 'Cashmeran', 'White Cedar'],
    design: {
      bodyShape: 'arch-medallion',
      capStyle: 'dome-pearl',
      glassTint: '#FFFFFF',
      liquidColor: '#F3EAD8',
      capColor: '#FFFDF9',
      metalFinish: '#DFBE7E',
      labelTheme: 'ivory-gold',
      scale: [1.0, 1.04, 0.88],
    },
  },
  {
    id: 24,
    slug: 'infinity',
    name: 'Infinity',
    collection: 'signature',
    category: 'Modern Woody Floral',
    concentration: 'Eau de Parfum',
    price50ml: 9900,
    price100ml: 14900,
    availability: 'In Stock',
    description:
      'Timeless harmony of white saffron, crystal jasmine, ambroxan, and cedarwood with boundless sillage.',
    topNotes: ['White Saffron', 'Mandarin', 'Pear'],
    heartNotes: ['Crystal Jasmine', 'Orange Blossom', 'Amberwood'],
    baseNotes: ['Fir Resin', 'Cedarwood', 'Ambroxan'],
    design: {
      bodyShape: 'sphere-orb',
      capStyle: 'ring-halo',
      glassTint: '#F5EFE4',
      liquidColor: '#D6B16B',
      capColor: '#D4AF37',
      metalFinish: '#D4AF37',
      labelTheme: 'ivory-gold',
      scale: [1.04, 1.02, 1.04],
    },
  },
  {
    id: 25,
    slug: 'dream-aura',
    name: 'Dream Aura',
    collection: 'signature',
    category: 'Ethereal Amber',
    concentration: 'Eau de Parfum',
    price50ml: 9500,
    price100ml: 14200,
    availability: 'In Stock',
    description:
      'Gossamer clouds of marshmallow iris, osmanthus apricot, and golden sandalwood.',
    topNotes: ['White Peach', 'Osmanthus', 'Pink Pepper'],
    heartNotes: ['Iris Cloud', 'Jasmine Tea', 'Heliotrope'],
    baseNotes: ['Golden Sandalwood', 'Whipped Amber', 'Musk'],
    design: {
      bodyShape: 'teardrop',
      capStyle: 'flat-disc',
      glassTint: '#FCF0EB',
      liquidColor: '#E8A589',
      capColor: '#DFBE7E',
      metalFinish: '#DFBE7E',
      labelTheme: 'pearl-gold',
      scale: [1.0, 1.08, 0.92],
    },
  },

  // ===================== COLLECTION 6: EXCLUSIVE (RIGHT 26-30) =====================
  {
    id: 26,
    slug: 'noir-intense',
    name: 'Noir Intense',
    collection: 'exclusive',
    category: 'Nocturnal Oud Leather',
    concentration: 'Extrait de Parfum',
    price50ml: 14500,
    price100ml: 21500,
    availability: 'Private Reserve',
    description:
      'Midnight black truffle, smoked birch tar, dark cacao, and aged Cambodian oud for commanding allure.',
    topNotes: ['Black Truffle', 'Black Cardamom', 'Bergamot'],
    heartNotes: ['Dark Cacao', 'Black Rose', 'Cambodian Oud'],
    baseNotes: ['Birch Leather', 'Patchouli', 'Obsidian Amber'],
    design: {
      bodyShape: 'tapered-obelisk',
      capStyle: 'beveled-cube',
      glassTint: '#3B2F2F',
      liquidColor: '#2A1D1B',
      capColor: '#1E1612',
      metalFinish: '#D4AF37',
      labelTheme: 'champagne-dark',
      scale: [1.0, 1.15, 0.95],
    },
  },
  {
    id: 27,
    slug: 'crystal',
    name: 'Crystal',
    collection: 'exclusive',
    category: 'Crystalline Floral Musk',
    concentration: 'Extrait de Parfum',
    price50ml: 13800,
    price100ml: 20400,
    availability: 'In Stock',
    description:
      'Diamond-pure white lotus, frosted pear, crystalline ambrox, and platinum cedarwood.',
    topNotes: ['Frosted Pear', 'Ice Bergamot', 'Pink Pepper'],
    heartNotes: ['White Lotus', 'Crystal Peony', 'Jasmine'],
    baseNotes: ['Crystalline Ambrox', 'Platinum Cedar', 'Pure Musk'],
    design: {
      bodyShape: 'diamond-prism',
      capStyle: 'faceted-crystal',
      glassTint: '#F4F9FC',
      liquidColor: '#D6E8F2',
      capColor: '#FFFFFF',
      metalFinish: '#E5C77D',
      labelTheme: 'pearl-gold',
      scale: [1.04, 1.08, 1.04],
    },
  },
  {
    id: 28,
    slug: 'mystique',
    name: 'Mystique',
    collection: 'exclusive',
    category: 'Incense Chypre',
    concentration: 'Extrait de Parfum',
    price50ml: 14100,
    price100ml: 20900,
    availability: 'Limited Reserve',
    description:
      'Sacred Omani frankincense, violet nightshade, and velvety myrrh veiled in warm plum wine.',
    topNotes: ['Spiced Plum', 'Elemi', 'Coriander'],
    heartNotes: ['Omani Frankincense', 'Nightshade Violet', 'Rose'],
    baseNotes: ['Velvet Myrrh', 'Oakmoss', 'Aged Patchouli'],
    design: {
      bodyShape: 'lotus-bud',
      capStyle: 'stepped-pagoda',
      glassTint: '#EADFF2',
      liquidColor: '#5B346E',
      capColor: '#C9A256',
      metalFinish: '#D4AF37',
      labelTheme: 'champagne-dark',
      scale: [1.02, 1.08, 0.98],
    },
  },
  {
    id: 29,
    slug: 'passion',
    name: 'Passion',
    collection: 'exclusive',
    category: 'Ruby Amber Spice',
    concentration: 'Extrait de Parfum',
    price50ml: 13600,
    price100ml: 19900,
    availability: 'In Stock',
    description:
      'Fiery pomegranate, Bulgarian crimson rose, red saffron, and sensual roasted tonka absolute.',
    topNotes: ['Ruby Pomegranate', 'Red Saffron', 'Blood Orange'],
    heartNotes: ['Bulgarian Rose', 'Cinnamon Blossom', 'Jasmine'],
    baseNotes: ['Roasted Tonka', 'Red Amber', 'Sandalwood'],
    design: {
      bodyShape: 'chalice-crest',
      capStyle: 'sphere-gem',
      glassTint: '#F9DCE0',
      liquidColor: '#A81C32',
      capColor: '#D4AF37',
      metalFinish: '#E5C77D',
      labelTheme: 'champagne-dark',
      scale: [1.04, 1.08, 0.94],
    },
  },
  {
    id: 30,
    slug: 'eternity',
    name: 'Eternity',
    collection: 'exclusive',
    category: 'Grand Extrait Reserve',
    concentration: 'Extrait de Parfum',
    price50ml: 15500,
    price100ml: 22900,
    availability: 'Private Reserve',
    description:
      'Velora’s crowning masterwork—rare white oud, gold-dusted iris, royal ambergris, and eternal vanilla.',
    topNotes: ['White Saffron', 'Bergamot Gold', 'Pear Blossom'],
    heartNotes: ['Gold-Dusted Iris', 'Centifolia Rose', 'White Oud'],
    baseNotes: ['Royal Ambergris', 'Eternal Vanilla', 'Sandalwood'],
    design: {
      bodyShape: 'emerald-cut',
      capStyle: 'baroque-crest',
      glassTint: '#FFF7E4',
      liquidColor: '#D19A36',
      capColor: '#E5C77D',
      metalFinish: '#E5C77D',
      labelTheme: 'ivory-gold',
      scale: [1.08, 1.12, 0.96],
    },
  },
];

export const PERFUMES = RAW_PERFUMES.map((p, idx) => ({
  ...p,
  indexInCollection: idx % 5,
  sizes: [
    { label: '50ml', ml: 50, price: p.price50ml },
    { label: '100ml', ml: 100, price: p.price100ml },
  ],
  // Extensible GLB path: drop custom <slug>.glb into public/models/perfumes/ to override procedural geometry
  modelPath: `${import.meta.env.BASE_URL}models/perfumes/${p.slug}.glb`,
  hasCustomGlb: false,
  image: createBottleThumbnail({
    name: p.name,
    collection: p.collection,
    liquidColor: p.design.liquidColor,
    glassTint: p.design.glassTint,
    capColor: p.design.capColor,
    shape: p.design.bodyShape,
    capStyle: p.design.capStyle,
    labelTheme: p.design.labelTheme,
  }),
}));

export const PERFUME_BY_ID = Object.fromEntries(PERFUMES.map((p) => [p.id, p]));
export const PERFUME_BY_SLUG = Object.fromEntries(PERFUMES.map((p) => [p.slug, p]));
