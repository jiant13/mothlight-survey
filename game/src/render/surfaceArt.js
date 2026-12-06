// A landing seen side-on: each world's sky with its gas giant, star or nebula hung in it, far
// hills sliding slower than the ground, the lit terrain line, Wick standing as the lander, the
// rover, scan arcs and the beams of light over sites the scan has found.
import { PALETTE, VIEW, font } from '../config.js';
import { between, seededRandom } from '../core/random.js';
import { clamp } from '../core/vector.js';
import { LANDER_X, SURFACE_WIDTH } from '../surface/surfaceSites.js';
import { drawWick } from './shipArt.js';

const skies = new Map();

function paintSky(world) {
  const canvas = document.createElement('canvas');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height * 0.75);
  world.sky.forEach((color, i) => g.addColorStop(i / (world.sky.length - 1), color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const rand = seededRandom(world.terrain.seed * 17);
  for (let i = 0; i < 160; i += 1) {
    ctx.fillStyle = `rgba(255,255,255,${between(rand, 0.15, 0.7) * (1 - i / 220)})`;
    ctx.fillRect(rand() * VIEW.width, rand() * VIEW.height * 0.45, 1.5, 1.5);
  }
  const body = world.skyBody;
  const bx = body.x * VIEW.width;
  const by = body.y * VIEW.height;
  const halo = ctx.createRadialGradient(bx, by, body.r * 0.6, bx, by, body.r * 2.4);
  halo.addColorStop(0, `${body.color}66`);
  halo.addColorStop(1, `${body.color}00`);
  ctx.fillStyle = halo;
  ctx.fillRect(bx - body.r * 2.5, by - body.r * 2.5, body.r * 5, body.r * 5);
  if (body.kind !== 'veil') {
    ctx.fillStyle = body.color;
    ctx.beginPath();
    ctx.arc(bx, by, body.r, 0, Math.PI * 2);
    ctx.fill();
    if (body.kind === 'gas') {
      ctx.save();
      ctx.clip();
      for (let y = -body.r; y < body.r; y += 14) {
        ctx.fillStyle = y % 28 === 0 ? 'rgba(120,60,30,0.3)' : 'rgba(255,240,200,0.18)';
        ctx.fillRect(bx - body.r, by + y, body.r * 2, 7);
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(10,14,30,0.55)';
      ctx.beginPath();
      ctx.arc(bx + body.r * 0.35, by + body.r * 0.25, body.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return canvas;
}

function drawHills(ctx, world, cameraX) {
  for (const [parallax, base, height, alpha] of [[0.2, 470, 120, 0.7], [0.45, 520, 80, 1]]) {
    ctx.fillStyle = world.hills;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.height);
    for (let x = 0; x <= VIEW.width; x += 16) {
      const wx = x + cameraX * parallax;
      const y = base - Math.abs(Math.sin(wx * 0.004) * height) - Math.sin(wx * 0.011) * height * 0.3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGround(ctx, expedition, cameraX, time) {
  const { world, terrain } = expedition;
  const g = ctx.createLinearGradient(0, 440, 0, VIEW.height);
  world.ground.forEach((color, i) => g.addColorStop(i / (world.ground.length - 1), color));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 8) ctx.lineTo(x, terrain.heightAt(x + cameraX));
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.width; x += 8) ctx.lineTo(x, terrain.heightAt(x + cameraX));
  ctx.stroke();
  if (world.glow) {
    ctx.strokeStyle = world.glow;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.45 + Math.sin(time * 2) * 0.15;
    for (let k = 0; k < 14; k += 1) {
      const wx = Math.floor((cameraX + k * 110) / 110) * 110 + 30;
      const sx = wx - cameraX;
      const top = terrain.heightAt(wx) + 30;
      ctx.beginPath();
      ctx.moveTo(sx, top);
      ctx.lineTo(sx + 18, top + 36);
      ctx.lineTo(sx + 6, top + 80);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawLander(ctx, expedition, cameraX, time) {
  const sx = LANDER_X - cameraX;
  const ground = expedition.terrain.heightAt(LANDER_X);
  ctx.strokeStyle = '#c9cfdf';
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx + side * 8, ground - 30);
    ctx.lineTo(sx + side * 26, ground);
    ctx.stroke();
  }
  drawWick(ctx, sx, ground - 48, -Math.PI / 2, { time, scale: 1.25 });
}

function drawRover(ctx, rover, cameraX) {
  ctx.save();
  ctx.translate(rover.x - cameraX, rover.y);
  ctx.rotate(rover.tilt);
  ctx.scale(rover.facing * 1.5, 1.5);
  ctx.fillStyle = '#efe6cf';
  ctx.fillRect(-26, -16, 52, 14);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(-26, -8, 52, 3);
  ctx.fillStyle = '#3b4f7a';
  ctx.fillRect(-20, -22, 30, 5);
  ctx.strokeStyle = '#c9cfdf';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, -16);
  ctx.lineTo(18, -32);
  ctx.stroke();
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.arc(20, -33, 4, 0, Math.PI * 2);
  ctx.fill();
  for (const wx of [-19, 0, 19]) {
    ctx.fillStyle = '#20232e';
    ctx.beginPath();
    ctx.arc(wx, 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a91a8';
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 3; k += 1) {
      const a = rover.wheelTurn * rover.facing + (k * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * 6, 2 - Math.sin(a) * 6);
      ctx.lineTo(wx + Math.cos(a) * 6, 2 + Math.sin(a) * 6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSites(ctx, expedition, cameraX, time) {
  for (const site of expedition.sites) {
    if (!site.found) continue;
    const sx = site.x - cameraX;
    if (sx < -200 || sx > VIEW.width + 200) continue;
    const ground = expedition.terrain.heightAt(site.x);
    const color = site.sampled ? '150,160,190' : '255,200,110';
    const beam = ctx.createLinearGradient(0, ground - 220, 0, ground);
    beam.addColorStop(0, `rgba(${color},0)`);
    beam.addColorStop(1, `rgba(${color},${site.sampled ? 0.25 : 0.55 + Math.sin(time * 3) * 0.15})`);
    ctx.fillStyle = beam;
    ctx.fillRect(sx - 14, ground - 220, 28, 220);
    ctx.fillStyle = `rgb(${color})`;
    ctx.beginPath();
    ctx.moveTo(sx, ground - 6);
    ctx.lineTo(sx + 9, ground - 18);
    ctx.lineTo(sx, ground - 30);
    ctx.lineTo(sx - 9, ground - 18);
    ctx.closePath();
    ctx.fill();
    ctx.font = font(14, 700);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = site.sampled ? PALETTE.muted : PALETTE.ink;
    ctx.fillText(site.sampled ? `✓ ${site.name}` : site.name, sx, ground - 232);
    ctx.font = font(12, 600);
    ctx.fillStyle = site.sampled ? PALETTE.faint : PALETTE.teal;
    ctx.fillText(site.sampled ? 'sampled' : `+${site.data} data`, sx, ground - 214);
    ctx.textAlign = 'left';
  }
}

function drawScanArcs(ctx, expedition, cameraX) {
  for (const ring of expedition.rings) {
    const fade = Math.max(0, 1 - ring.radius / 840);
    ctx.strokeStyle = `rgba(95,230,210,${0.8 * fade})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ring.x - cameraX, ring.y, ring.radius, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
}

export function surfaceCameraX(expedition) {
  return clamp(expedition.rover.x - VIEW.width * 0.42, 0, SURFACE_WIDTH - VIEW.width);
}

/** Draws the whole landing scene, everything but the interface. */
export function drawSurface(ctx, expedition, time) {
  let sky = skies.get(expedition.world.id);
  if (!sky) {
    sky = paintSky(expedition.world);
    skies.set(expedition.world.id, sky);
  }
  const cameraX = surfaceCameraX(expedition);
  ctx.drawImage(sky, 0, 0);
  drawHills(ctx, expedition.world, cameraX);
  drawGround(ctx, expedition, cameraX, time);
  drawSites(ctx, expedition, cameraX, time);
  drawLander(ctx, expedition, cameraX, time);
  drawScanArcs(ctx, expedition, cameraX);
  drawRover(ctx, expedition.rover, cameraX);
}
