import * as THREE from 'three';

const textureCache = new Map();

/**
 * Generates a high-resolution cream & champagne-gold veined marble texture
 * matching the glossy showroom floor and central island in the reference videos.
 */
export function getMarbleTexture(variant = 'floor') {
  const key = `marble-${variant}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Warm ivory / cream base
  const grad = ctx.createLinearGradient(0, 0, size, size);
  if (variant === 'floor') {
    grad.addColorStop(0, '#FBF6EE');
    grad.addColorStop(0.5, '#F3E9D8');
    grad.addColorStop(1, '#F9F1E4');
  } else {
    grad.addColorStop(0, '#FAF4E8');
    grad.addColorStop(1, '#EDE0CB');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle stone clouds
  for (let i = 0; i < 40; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * size;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * size;
    const r = 60 + (i % 5) * 35;
    const rad = ctx.createRadialGradient(x, y, 4, x, y, r);
    rad.addColorStop(0, 'rgba(218, 196, 162, 0.14)');
    rad.addColorStop(1, 'rgba(218, 196, 162, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, size, size);
  }

  // Organic champagne & taupe veins
  const veinCount = variant === 'floor' ? 16 : 12;
  for (let v = 0; v < veinCount; v++) {
    ctx.beginPath();
    let x = ((v * 97) % size);
    let y = ((v * 53) % size);
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += Math.sin(v * 3.1 + s * 0.9) * 42 + 18;
      y += Math.cos(v * 1.7 + s * 1.1) * 36 + 14;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      v % 3 === 0
        ? 'rgba(196, 158, 92, 0.24)'
        : 'rgba(170, 148, 120, 0.18)';
    ctx.lineWidth = v % 4 === 0 ? 2.2 : 1.0;
    ctx.stroke();
  }

  // Subtle tile grid lines for showroom floor slabs
  if (variant === 'floor') {
    ctx.strokeStyle = 'rgba(201, 162, 86, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, size, size);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (variant === 'floor') {
    tex.repeat.set(7, 9);
  } else {
    tex.repeat.set(2, 1);
  }
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates an individual luxury embossed bottle label texture for each of the 30 perfumes.
 */
export function getBottleLabelTexture(perfume) {
  const key = `label-${perfume.id}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const isDark = perfume.design.labelTheme === 'champagne-dark';
  const isPearl = perfume.design.labelTheme === 'pearl-gold';

  // Background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (isDark) {
    bg.addColorStop(0, '#221811');
    bg.addColorStop(1, '#3A2A1D');
  } else if (isPearl) {
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(1, '#F5EFE2');
  } else {
    bg.addColorStop(0, '#FFFDF8');
    bg.addColorStop(1, '#F3E7D1');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Double gold frame
  ctx.strokeStyle = '#C9A256';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = '#E5C77D';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, w - 60, h - 60);

  // Lotus crest mark at top
  ctx.save();
  ctx.translate(w / 2, 76);
  ctx.fillStyle = '#C9A256';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(14, -6, 0, 10);
  ctx.quadraticCurveTo(-14, -6, 0, -22);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.quadraticCurveTo(-24, -4, -18, -14);
  ctx.quadraticCurveTo(-8, -6, -4, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, 8);
  ctx.quadraticCurveTo(24, -4, 18, -14);
  ctx.quadraticCurveTo(8, -6, 4, 8);
  ctx.fill();
  ctx.restore();

  // Brand name
  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? '#E5C77D' : '#8C6723';
  ctx.font = '600 24px Georgia, serif';
  ctx.fillText('V E L O R A', w / 2, 126);

  // Divider line
  ctx.strokeStyle = 'rgba(201, 162, 86, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 146);
  ctx.lineTo(w - 110, 146);
  ctx.stroke();

  // Individual Perfume Name
  ctx.fillStyle = isDark ? '#FFF9EE' : '#231910';
  const nameLen = perfume.name.length;
  const fontSize = nameLen > 14 ? 36 : nameLen > 10 ? 42 : 48;
  ctx.font = `bold ${fontSize}px Georgia, serif`;
  ctx.fillText(perfume.name.toUpperCase(), w / 2, 212);

  // Collection & Concentration
  ctx.fillStyle = isDark ? '#DFBE7E' : '#9B732A';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${perfume.collection.toUpperCase()} COLLECTION`,
    w / 2,
    260
  );

  ctx.fillStyle = isDark ? '#CFC1AE' : '#6A5640';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(perfume.concentration, w / 2, 304);

  // Bottom mark
  ctx.fillStyle = '#C9A256';
  ctx.font = '500 15px sans-serif';
  ctx.fillText('PARIS  •  MAISON DE PARFUM', w / 2, 338);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates an illuminated signage plaque texture for each collection arch.
 */
export function getCollectionSignTexture(collection) {
  const key = `sign-${collection.id}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FAF2E3';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#C9A256';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8C6723';
  ctx.font = '600 16px sans-serif';
  ctx.fillText(
    `${collection.side.toUpperCase()} GALLERY  •  VELORA`,
    w / 2,
    40
  );

  ctx.fillStyle = '#2E2217';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(collection.name.toUpperCase(), w / 2, 86);

  ctx.fillStyle = '#9B732A';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(collection.subtitle, w / 2, 110);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates the grand VELORA PERFUMES rear wall emblem & wordmark texture.
 */
export function getBrandWallTexture() {
  const key = 'velora-brand-wall';
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 1024;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep luxury espresso-obsidian radial backdrop so the rear logo stands out cleanly
  const rad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 540);
  rad.addColorStop(0, '#261B12');
  rad.addColorStop(0.55, '#1A130D');
  rad.addColorStop(1, '#100B07');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  // Subtle champagne-gold inner inlay frame
  ctx.strokeStyle = 'rgba(201, 162, 86, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Luminous champagne-gold lotus crest
  const gGrad = ctx.createLinearGradient(w / 2 - 120, 140, w / 2 + 120, 320);
  gGrad.addColorStop(0, '#FAF0D0');
  gGrad.addColorStop(0.5, '#DFBE7E');
  gGrad.addColorStop(1, '#B08738');

  ctx.save();
  ctx.translate(w / 2, 240);
  ctx.fillStyle = gGrad;

  // Center petal
  ctx.beginPath();
  ctx.moveTo(0, -105);
  ctx.quadraticCurveTo(46, -32, 0, 30);
  ctx.quadraticCurveTo(-46, -32, 0, -105);
  ctx.fill();

  // Inner left/right petals
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 10, 26);
    ctx.quadraticCurveTo(dir * 82, -26, dir * 68, -76);
    ctx.quadraticCurveTo(dir * 24, -44, dir * 10, 26);
    ctx.fill();

    // Outer petals
    ctx.beginPath();
    ctx.moveTo(dir * 18, 34);
    ctx.quadraticCurveTo(dir * 118, 12, dir * 104, -36);
    ctx.quadraticCurveTo(dir * 52, -10, dir * 18, 34);
    ctx.fill();
  }
  ctx.restore();

  // VELORA wordmark in warm ivory-gold
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFF7E6';
  ctx.font = '600 108px Georgia, serif';
  ctx.fillText('V E L O R A', w / 2, 418);

  // PERFUMES subtitle in champagne gold
  ctx.fillStyle = '#DFBE7E';
  ctx.font = '600 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('P  E  R  F  U  M  E  S', w / 2, 488);

  // Subtle decorative gold rule
  ctx.strokeStyle = '#C9A256';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 180, 530);
  ctx.lineTo(w / 2 + 180, 530);
  ctx.stroke();

  ctx.fillStyle = '#D6B77A';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('Haute Parfumerie • Est. Maison Velora', w / 2, 578);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}
