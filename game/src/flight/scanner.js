// The scan: a ring of light that rolls out from Wick, and every body it touches answers with a
// ping and its name. Heavy bodies nearby are felt before they are seen, as gravity blips.
import { SCAN } from '../config.js';
import { distance } from '../core/vector.js';
import { BODIES, VEIL } from '../world/sector.js';
import { KNOWS, learn, knows } from '../mission/missionState.js';

export function createScanner() {
  return { cooldown: 0, rings: [], pings: [] };
}

export function insideVeil(point) {
  return distance(point, VEIL) < VEIL.radius;
}

/** The scan's reach where the ship is now: halved inside the Veil. */
export function scanReach(mission, ship) {
  return insideVeil(ship) ? mission.scanRange * 0.5 : mission.scanRange;
}

/** Sends out a scan ring if the scanner has cooled; returns whether it fired. */
export function fireScan(scanner, ship, mission) {
  if (scanner.cooldown > 0) return false;
  scanner.cooldown = SCAN.cooldown;
  scanner.rings.push({ x: ship.x, y: ship.y, radius: 0, reach: scanReach(mission, ship), touched: new Set() });
  return true;
}

/**
 * Rolls each ring outward. A body the ring reaches is scanned; `onAnswer(body, isNew)` hears
 * about each one so the game can ping, log and play its sound.
 */
export function updateScanner(scanner, mission, dt, onAnswer) {
  scanner.cooldown = Math.max(0, scanner.cooldown - dt);
  for (const ring of scanner.rings) {
    ring.radius += SCAN.ringSpeed * dt;
    for (const body of BODIES) {
      if (body.kind === 'carrier' || ring.touched.has(body.id)) continue;
      const gap = distance(ring, body) - body.radius;
      if (gap > ring.radius || gap > ring.reach) continue;
      ring.touched.add(body.id);
      const isNew = !knows(mission, body.id, KNOWS.scanned);
      learn(mission, body.id, KNOWS.scanned);
      scanner.pings.push({ id: body.id, age: 0, isNew });
      onAnswer(body, isNew);
    }
  }
  scanner.rings = scanner.rings.filter((ring) => ring.radius < ring.reach + 80);
  for (const ping of scanner.pings) ping.age += dt;
  scanner.pings = scanner.pings.filter((ping) => ping.age < 2.6);
}

/** Heavy, unscanned bodies within sensing range show up as blips before any scan. */
export function senseNearby(mission, ship) {
  for (const body of BODIES) {
    if (body.scanOnly || !body.mass) continue;
    if (distance(ship, body) < SCAN.senseRange) learn(mission, body.id, KNOWS.sensed);
  }
}
