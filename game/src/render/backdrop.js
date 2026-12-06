// The sky behind the Quiet Reach, painted once into layers and slid at different speeds: a far
// nebula wash, two star fields, the Veil nebula in the world itself, and the loose rock belt.
import { VIEW } from '../config.js';
import { between, pickOne, seededRandom } from '../core/random.js';
import { BELT, SECTOR, VEIL } from '../world/sector.js';

const FAR_PARALLAX = 0.06;
const STAR_LAYERS = [
  { parallax: 0.22, count: 520, size: [0.6, 1.4], alpha: [0.25, 0.7], seed: 3 },
  { parallax: 0.55, count: 140, size: [1, 2.2], alpha: [0.45, 1], seed: 5 },
];
const TILE = 1024;

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function softBlob(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** The far wash: deep blue to violet, a few broad clouds and the faintest stars. */
function paintFarSky() {
  const width = Math.ceil(VIEW.width + SECTOR.width * FAR_PARALLAX);
  const height = Math.ceil(VIEW.height + SECTOR.height * FAR_PARALLAX);
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(1977);
  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, '#070a18');
  base.addColorStop(0.5, '#0a0b1f');
  base.addColorStop(1, '#0d0a1c');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);
  const tints = ['rgba(64,88,190,A)', 'rgba(120,70,170,A)', 'rgba(40,140,160,A)', 'rgba(170,80,120,A)'];
  for (let i = 0; i < 26; i += 1) {
    softBlob(ctx, rand() * width, rand() * height, between(rand, 160, 420), pickOne(rand, tints), between(rand, 0.05, 0.13));
  }
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = `rgba(210,220,255,${between(rand, 0.1, 0.35)})`;
    ctx.fillRect(rand() * width, rand() * height, 1, 1);
  }
  return canvas;
}

function paintStarTile(layer) {
  const canvas = makeCanvas(TILE, TILE);
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(layer.seed);
  const hues = ['255,255,255', '200,220,255', '255,230,200', '180,240,255'];
  for (let i = 0; i < layer.count; i += 1) {
    const x = rand() * TILE;
    const y = rand() * TILE;
    const r = between(rand, layer.size[0], layer.size[1]);
    const a = between(rand, layer.alpha[0], layer.alpha[1]);
    const hue = pickOne(rand, hues);
    if (r > 1.6) softBlob(ctx, x, y, r * 4, `rgba(${hue},A)`, a * 0.25);
    ctx.fillStyle = `rgba(${hue},${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

/** The Veil: layered violet and teal cloud, thickest at its heart where Hollow hides. */
function paintVeil() {
  const size = Math.ceil(VEIL.radius * 2.4);
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(5150);
  const c = size / 2;
  for (let i = 0; i < 70; i += 1) {
    const angle = rand() * Math.PI * 2;
    const reach = Math.sqrt(rand()) * VEIL.radius * 0.95;
    const x = c + Math.cos(angle) * reach;
    const y = c + Math.sin(angle) * reach * 0.8;
    const tint = pickOne(rand, ['rgba(150,90,220,A)', 'rgba(80,190,200,A)', 'rgba(210,110,190,A)', 'rgba(110,120,240,A)']);
    softBlob(ctx, x, y, between(rand, 140, 380), tint, between(rand, 0.06, 0.16));
  }
  softBlob(ctx, c, c, VEIL.radius * 0.7, 'rgba(120,80,200,A)', 0.12);
  return canvas;
}

function makeBeltRocks() {
  const rand = seededRandom(BELT.seed);
  return Array.from({ length: BELT.count }, () => {
    const x = between(rand, BELT.fromX, BELT.toX);
    const along = between(rand, 300, SECTOR.height - 300);
    return {
      x: x + (along - SECTOR.height / 2) * BELT.slant,
      y: along,
      r: between(rand, 3, 15) * (rand() < 0.08 ? 2.2 : 1),
      spin: between(rand, -0.6, 0.6),
      phase: rand() * Math.PI * 2,
      shade: between(rand, 0.35, 0.75),
    };
  });
}

export function createBackdrop() {
  const far = paintFarSky();
  const tiles = STAR_LAYERS.map((layer) => ({ layer, canvas: paintStarTile(layer) }));
  const veil = paintVeil();
  const rocks = makeBeltRocks();

  return {
    /** Far wash and both star fields, slid by the camera at their own parallax. */
    drawSky(ctx, camera) {
      ctx.drawImage(far, -camera.x * FAR_PARALLAX, -camera.y * FAR_PARALLAX);
      for (const { layer, canvas } of tiles) {
        const ox = -(((camera.x * layer.parallax) % TILE) + TILE) % TILE;
        const oy = -(((camera.y * layer.parallax) % TILE) + TILE) % TILE;
        for (let x = ox; x < VIEW.width; x += TILE) {
          for (let y = oy; y < VIEW.height; y += TILE) ctx.drawImage(canvas, x, y);
        }
      }
    },
    drawVeil(ctx, camera, view = { w: VIEW.width, h: VIEW.height }) {
      const half = veil.width / 2;
      const x = VEIL.x - half - camera.x;
      const y = VEIL.y - half - camera.y;
      if (x > view.w || y > view.h || x + veil.width < 0 || y + veil.height < 0) return;
      ctx.drawImage(veil, x, y);
    },
    drawBelt(ctx, camera, time, view = { w: VIEW.width, h: VIEW.height }) {
      for (const rock of rocks) {
        const sx = rock.x - camera.x;
        const sy = rock.y - camera.y;
        if (sx < -40 || sy < -40 || sx > view.w + 40 || sy > view.h + 40) continue;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rock.phase + time * rock.spin);
        const light = Math.round(80 + rock.shade * 90);
        ctx.fillStyle = `rgb(${light},${light - 10},${light - 22})`;
        ctx.beginPath();
        for (let k = 0; k < 7; k += 1) {
          const a = (k / 7) * Math.PI * 2;
          const wobble = 0.72 + ((k * 37 + rock.phase * 10) % 7) / 20;
          ctx.lineTo(Math.cos(a) * rock.r * wobble, Math.sin(a) * rock.r * wobble);
        }
        ctx.closePath();
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = 'rgba(0,0,10,0.45)';
        ctx.beginPath();
        ctx.arc(rock.r * 0.25, rock.r * 0.25, rock.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
  };
}
