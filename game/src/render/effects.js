// Motion you can read: exhaust sparks, the fading wake behind Wick, the dotted drift path ahead,
// scan rings rolling out, the answering pings, and the burst when a discovery lands.
import { bodyById } from '../world/sector.js';

export function createEffects() {
  return { particles: [] };
}

/** Sparks thrown from the lantern engine, carried along with the ship's own drift. */
export function emitExhaust(fx, ship, dt) {
  const power = ship.thrusting ? 1 : ship.braking ? 0.35 : 0;
  const count = Math.floor(power * 70 * dt + Math.random());
  const back = ship.angle + Math.PI;
  for (let i = 0; i < count; i += 1) {
    const spread = (Math.random() - 0.5) * 0.5;
    const speed = 160 + Math.random() * 140;
    fx.particles.push({
      x: ship.x + Math.cos(back) * 22,
      y: ship.y + Math.sin(back) * 22,
      vx: ship.vx + Math.cos(back + spread) * speed,
      vy: ship.vy + Math.sin(back + spread) * speed,
      life: 0.5 + Math.random() * 0.4,
      age: 0,
      size: 1.5 + Math.random() * 2.5,
      hue: Math.random() < 0.7 ? '255,190,90' : '255,240,200',
    });
  }
}

/** A ring of bright motes where a discovery lands. */
export function emitBurst(fx, x, y, hue = '255,214,140', count = 46) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
    const speed = 80 + Math.random() * 160;
    fx.particles.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1.1 + Math.random() * 0.6, age: 0, size: 2 + Math.random() * 2, hue });
  }
}

export function updateEffects(fx, dt) {
  for (const p of fx.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 1 - dt * 1.2;
    p.vy *= 1 - dt * 1.2;
  }
  fx.particles = fx.particles.filter((p) => p.age < p.life);
}

export function drawParticles(ctx, fx, camera) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of fx.particles) {
    const fade = 1 - p.age / p.life;
    ctx.fillStyle = `rgba(${p.hue},${fade * 0.9})`;
    ctx.beginPath();
    ctx.arc(p.x - camera.x, p.y - camera.y, p.size * (0.5 + fade * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The wake: where Wick has been in the last few seconds, fading out behind it. */
export function drawWake(ctx, ship, camera) {
  const points = ship.trail;
  for (let i = 1; i < points.length; i += 1) {
    const t = i / points.length;
    ctx.strokeStyle = `rgba(255,190,110,${t * 0.35})`;
    ctx.lineWidth = 1 + t * 2;
    ctx.beginPath();
    ctx.moveTo(points[i - 1].x - camera.x, points[i - 1].y - camera.y);
    ctx.lineTo(points[i].x - camera.x, points[i].y - camera.y);
    ctx.stroke();
  }
}

/** The drift path: dots along where Wick coasts if it stops burning now. */
export function drawDriftPath(ctx, points, camera) {
  for (let i = 2; i < points.length; i += 2) {
    const t = 1 - i / points.length;
    ctx.fillStyle = `rgba(95,230,210,${0.15 + t * 0.6})`;
    ctx.beginPath();
    ctx.arc(points[i].x - camera.x, points[i].y - camera.y, 1.4 + t * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const end = points[points.length - 1];
  if (!end) return;
  const ex = end.x - camera.x;
  const ey = end.y - camera.y;
  ctx.strokeStyle = 'rgba(95,230,210,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ex - 6, ey);
  ctx.lineTo(ex + 6, ey);
  ctx.moveTo(ex, ey - 6);
  ctx.lineTo(ex, ey + 6);
  ctx.stroke();
}

export function drawScanRings(ctx, scanner, camera) {
  for (const ring of scanner.rings) {
    const sx = ring.x - camera.x;
    const sy = ring.y - camera.y;
    const fade = Math.max(0, 1 - ring.radius / (ring.reach + 80));
    ctx.strokeStyle = `rgba(95,230,210,${0.85 * fade})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, sy, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(95,230,210,${0.18 * fade})`;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0, ring.radius - 7), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([4, 10]);
    ctx.strokeStyle = `rgba(95,230,210,${0.3 * fade})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sx, sy, ring.reach, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** Each body the scan touched answers with a widening bracket and a tick. */
export function drawPings(ctx, scanner, camera) {
  for (const ping of scanner.pings) {
    const body = bodyById(ping.id);
    const sx = body.x - camera.x;
    const sy = body.y - camera.y;
    const t = Math.min(1, ping.age / 0.6);
    const fade = Math.max(0, 1 - ping.age / 2.6);
    const r = body.radius + 14 + t * 18;
    ctx.strokeStyle = ping.isNew ? `rgba(255,214,140,${fade})` : `rgba(95,230,210,${fade * 0.7})`;
    ctx.lineWidth = 2;
    for (let k = 0; k < 4; k += 1) {
      const a = k * (Math.PI / 2) + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(sx, sy, r, a - 0.3, a + 0.3);
      ctx.stroke();
    }
  }
}
