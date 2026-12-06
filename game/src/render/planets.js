// Planet portraits, painted once per body into a sprite: a base by kind (gas bands, craters, ice
// cracks, lava veins, sea and cloud, glass facets), then the starlight's terminator, a rim light
// and, for some, an atmosphere glow and rings.
import { between, makeNoise1D, seededRandom } from '../core/random.js';
import { STARLIGHT } from '../world/sector.js';

const LOOKS = {
  gas: { base: ['#f2c27a', '#c8823e', '#7a4424'], glow: 'rgba(255,190,120,A)' },
  rock: { base: ['#c9a385', '#8e6a52', '#4a3530'], glow: null },
  ice: { base: ['#e9f6ff', '#9cc8e6', '#4f7fa8'], glow: 'rgba(170,220,255,A)' },
  lava: { base: ['#5a3a34', '#2c1c1d', '#140c10'], glow: 'rgba(255,110,60,A)' },
  ocean: { base: ['#7fe6d0', '#2a8f9a', '#123e58'], glow: 'rgba(120,240,220,A)' },
  glass: { base: ['#f1dcff', '#b18ce8', '#5a3e9a'], glow: 'rgba(200,160,255,A)' },
};

function makeCanvas(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function disk(ctx, r) {
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
}

function paintBase(ctx, r, look) {
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, look.base[0]);
  g.addColorStop(0.55, look.base[1]);
  g.addColorStop(1, look.base[2]);
  ctx.fillStyle = g;
  disk(ctx, r);
  ctx.fill();
}

function paintGasBands(ctx, r, seed) {
  const noise = makeNoise1D(seed);
  const tones = ['rgba(255,236,190,0.35)', 'rgba(150,80,40,0.35)', 'rgba(230,160,90,0.4)', 'rgba(110,60,40,0.3)'];
  ctx.filter = 'blur(2px)';
  for (let y = -r; y < r; y += 5) {
    const wobble = noise(y * 0.05) * 10 - 5;
    ctx.fillStyle = tones[Math.floor(noise(y * 0.021 + 40) * tones.length)];
    ctx.fillRect(-r, y + wobble, r * 2, 6);
  }
  ctx.filter = 'none';
  ctx.fillStyle = 'rgba(200,90,60,0.75)';
  ctx.beginPath();
  ctx.ellipse(r * 0.3, r * 0.28, r * 0.16, r * 0.08, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,180,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function paintCraters(ctx, r, rand, count) {
  for (let i = 0; i < count; i += 1) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.9;
    const cr = between(rand, r * 0.04, r * 0.16);
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d;
    ctx.fillStyle = 'rgba(40,24,22,0.35)';
    ctx.beginPath();
    ctx.arc(x, y, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,200,0.25)';
    ctx.lineWidth = Math.max(1, cr * 0.18);
    ctx.beginPath();
    ctx.arc(x, y, cr, Math.PI * 1.0, Math.PI * 1.75);
    ctx.stroke();
  }
}

function paintCracks(ctx, r, rand, color, width, count) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    let x = between(rand, -r, r);
    let y = between(rand, -r, r);
    let heading = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 7; s += 1) {
      heading += between(rand, -0.7, 0.7);
      x += Math.cos(heading) * r * 0.12;
      y += Math.sin(heading) * r * 0.12;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function paintSea(ctx, r, rand) {
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = `rgba(150,230,120,${between(rand, 0.15, 0.3)})`;
    ctx.beginPath();
    ctx.ellipse(between(rand, -r, r) * 0.7, between(rand, -r, r) * 0.7, r * between(rand, 0.08, 0.2), r * between(rand, 0.05, 0.12), rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i += 1) {
    ctx.lineWidth = between(rand, 2, 6);
    const y = between(rand, -r, r) * 0.85;
    const x = between(rand, -r, r) * 0.6;
    ctx.beginPath();
    ctx.arc(x, y + r * 0.6, r * between(rand, 0.4, 0.9), -Math.PI * 0.62, -Math.PI * 0.38);
    ctx.stroke();
  }
}

function paintFacets(ctx, r, rand) {
  for (let i = 0; i < 26; i += 1) {
    const cx = between(rand, -r, r);
    const cy = between(rand, -r, r);
    const size = between(rand, r * 0.12, r * 0.32);
    ctx.fillStyle = rand() < 0.5 ? `rgba(255,240,255,${between(rand, 0.12, 0.35)})` : `rgba(60,30,120,${between(rand, 0.15, 0.35)})`;
    ctx.beginPath();
    for (let k = 0; k < 3 + Math.floor(rand() * 2); k += 1) {
      const a = rand() * Math.PI * 2;
      ctx.lineTo(cx + Math.cos(a) * size, cy + Math.sin(a) * size);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function paintTerminator(ctx, r) {
  const lx = STARLIGHT.x;
  const ly = STARLIGHT.y;
  const shade = ctx.createLinearGradient(lx * r, ly * r, -lx * r, -ly * r);
  shade.addColorStop(0, 'rgba(3,4,14,0)');
  shade.addColorStop(0.42, 'rgba(3,4,14,0.08)');
  shade.addColorStop(0.68, 'rgba(3,4,14,0.6)');
  shade.addColorStop(0.9, 'rgba(3,4,14,0.9)');
  shade.addColorStop(1, 'rgba(3,4,14,0.95)');
  ctx.fillStyle = shade;
  disk(ctx, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,230,0.55)';
  ctx.lineWidth = Math.max(1.5, r * 0.025);
  const lit = Math.atan2(ly, lx);
  ctx.beginPath();
  ctx.arc(0, 0, r - ctx.lineWidth / 2, lit - 1.1, lit + 1.1);
  ctx.stroke();
}

function ringPath(ctx, r, from, to) {
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 2.05, r * 0.5, -0.32, from, to);
}

function paintRings(ctx, r, front) {
  const from = front ? 0 : Math.PI;
  const to = front ? Math.PI : Math.PI * 2;
  for (const [scale, width, color] of [[1, 10, 'rgba(240,210,160,0.55)'], [0.9, 5, 'rgba(200,150,100,0.5)'], [1.08, 4, 'rgba(255,235,200,0.35)']]) {
    ctx.save();
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = width / scale;
    ringPath(ctx, r, from, to);
    ctx.stroke();
    ctx.restore();
  }
}

/** Paints one planet into a sprite canvas centred on the body. */
function paintPlanet(body) {
  const r = body.radius;
  const look = LOOKS[body.kind];
  const pad = body.ring ? r * 1.25 : r * 0.45;
  const size = Math.ceil((r + pad) * 2);
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(body.seed);
  ctx.translate(size / 2, size / 2);
  if (look.glow) {
    const g = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 1.35);
    g.addColorStop(0, look.glow.replace('A', '0.45'));
    g.addColorStop(1, look.glow.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
  }
  if (body.ring) paintRings(ctx, r, false);
  paintBase(ctx, r, look);
  ctx.save();
  disk(ctx, r);
  ctx.clip();
  if (body.kind === 'gas') paintGasBands(ctx, r, body.seed);
  if (body.kind === 'rock') paintCraters(ctx, r, rand, 22);
  if (body.kind === 'ice') {
    paintCracks(ctx, r, rand, 'rgba(80,140,200,0.55)', Math.max(1, r * 0.03), 9);
    paintCraters(ctx, r, rand, 5);
  }
  if (body.kind === 'lava') {
    paintCracks(ctx, r, rand, 'rgba(255,120,50,0.35)', r * 0.08, 10);
    paintCracks(ctx, r, rand, 'rgba(255,200,90,0.9)', Math.max(1.5, r * 0.025), 10);
  }
  if (body.kind === 'ocean') paintSea(ctx, r, rand);
  if (body.kind === 'glass') paintFacets(ctx, r, rand);
  paintTerminator(ctx, r);
  ctx.restore();
  if (body.ring) paintRings(ctx, r, true);
  return canvas;
}

const sprites = new Map();

export function isPlanet(body) {
  return body.kind in LOOKS;
}

/** Draws a planet at a screen point, slowly turning its sprite for a little life. */
export function drawPlanet(ctx, body, sx, sy, time) {
  let sprite = sprites.get(body.id);
  if (!sprite) {
    sprite = paintPlanet(body);
    sprites.set(body.id, sprite);
  }
  ctx.save();
  ctx.translate(sx, sy);
  if (body.kind === 'glass') ctx.rotate(Math.sin(time * 0.2) * 0.04);
  ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
  if (body.kind === 'lava') {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.15 + Math.sin(time * 1.7) * 0.08;
    ctx.fillStyle = '#ff6a2a';
    disk(ctx, body.radius * 1.02);
    ctx.fill();
  }
  ctx.restore();
}
