// Gravity wells of the Quiet Reach, solid surfaces, and the drift path Wick will follow if it
// stops burning now (the dotted line ahead of the ship).
import { BODIES } from '../world/sector.js';

const WELLS = BODIES.filter((body) => body.mass > 0);
const SOLIDS = BODIES.filter((body) => body.kind !== 'carrier' && body.kind !== 'beacon');

/** The pull at a point, summed over every well whose reach it is inside. */
export function gravityAt(x, y) {
  let gx = 0;
  let gy = 0;
  for (const well of WELLS) {
    const dx = well.x - x;
    const dy = well.y - y;
    const reach = well.radius * 9;
    const d2 = dx * dx + dy * dy;
    if (d2 > reach * reach) continue;
    const d = Math.sqrt(Math.max(d2, (well.radius * 1.1) ** 2));
    const pull = well.mass / (d * d);
    gx += (dx / d) * pull;
    gy += (dy / d) * pull;
  }
  return { x: gx, y: gy };
}

/** Keeps a moving point out of solid bodies; returns the body it touched, if any. */
export function resolveContact(mover) {
  for (const body of SOLIDS) {
    const dx = mover.x - body.x;
    const dy = mover.y - body.y;
    const d = Math.hypot(dx, dy);
    const skin = body.radius + 10;
    if (d >= skin || d === 0) continue;
    const nx = dx / d;
    const ny = dy / d;
    mover.x = body.x + nx * skin;
    mover.y = body.y + ny * skin;
    const into = mover.vx * nx + mover.vy * ny;
    if (into < 0) {
      mover.vx -= 1.4 * into * nx;
      mover.vy -= 1.4 * into * ny;
      mover.vx *= 0.7;
      mover.vy *= 0.7;
    }
    return body;
  }
  return null;
}

/** Where an unpowered ship drifts over the next `seconds`, as points to draw. */
export function predictDrift(ship, seconds = 3.4, step = 1 / 20) {
  const ghost = { x: ship.x, y: ship.y, vx: ship.vx, vy: ship.vy };
  const points = [];
  for (let t = 0; t < seconds; t += step) {
    const pull = gravityAt(ghost.x, ghost.y);
    ghost.vx += pull.x * step;
    ghost.vy += pull.y * step;
    ghost.x += ghost.vx * step;
    ghost.y += ghost.vy * step;
    points.push({ x: ghost.x, y: ghost.y });
    if (resolveContact(ghost)) break;
  }
  return points;
}
