// The survey moth Wick in flight: turning, main burn, retro burn, drift under gravity, and the
// fuel every burn costs. No friction: what you set moving keeps moving.
import { SHIP } from '../config.js';
import { clamp } from '../core/vector.js';
import { gravityAt, resolveContact } from './gravity.js';

export function createShip(x, y, angle = 0) {
  return {
    x, y, vx: 0, vy: 0, angle,
    fuel: SHIP.fuelMax,
    thrusting: false,
    braking: false,
    flame: 0,
    trail: [],
    trailClock: 0,
    bumped: null,
  };
}

export function speedOf(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

/**
 * One step of flight. `controls` is { turn: -1..1, thrust, brake }. Braking fires the engine
 * against the drift, at a lower rate, until Wick sits still.
 */
export function flyShip(ship, controls, dt) {
  ship.angle += controls.turn * SHIP.turnRate * dt;
  const hasFuel = ship.fuel > 0;
  const speed = speedOf(ship);
  ship.thrusting = controls.thrust && hasFuel;
  ship.braking = !ship.thrusting && controls.brake && hasFuel && speed > 4;

  let ax = 0;
  let ay = 0;
  let burn = 0;
  if (ship.thrusting) {
    ax += Math.cos(ship.angle) * SHIP.thrust;
    ay += Math.sin(ship.angle) * SHIP.thrust;
    burn = SHIP.burnPerSecond * dt;
  } else if (ship.braking) {
    const push = Math.min(SHIP.thrust * 0.7, speed / dt);
    ax -= (ship.vx / speed) * push;
    ay -= (ship.vy / speed) * push;
    burn = SHIP.burnPerSecond * 0.7 * dt * (push / (SHIP.thrust * 0.7));
  }

  const pull = gravityAt(ship.x, ship.y);
  ship.vx += (ax + pull.x) * dt;
  ship.vy += (ay + pull.y) * dt;
  const capped = speedOf(ship);
  if (capped > SHIP.maxSpeed) {
    ship.vx *= SHIP.maxSpeed / capped;
    ship.vy *= SHIP.maxSpeed / capped;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.bumped = resolveContact(ship);
  ship.fuel = clamp(ship.fuel - burn, 0, Infinity);

  const flameTarget = ship.thrusting ? 1 : ship.braking ? 0.45 : 0;
  ship.flame += (flameTarget - ship.flame) * Math.min(1, dt * 10);
  recordTrail(ship, dt);
  return burn;
}

function recordTrail(ship, dt) {
  ship.trailClock += dt;
  if (ship.trailClock < 0.06) return;
  ship.trailClock = 0;
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 120) ship.trail.shift();
}
