// One landing: the rover leaves the lander, scans for buried sites, drives to each and samples
// it, and gets back before the battery runs out (or the lander recalls it automatically).
import { LANDER_X, SURFACES } from './surfaceSites.js';
import { buildTerrain } from './terrain.js';
import { createRover, driveRover } from './rover.js';

const SCAN_REACH = 780;
const SCAN_SPEED = 1100;
const REACH = 70;

export function beginExpedition(surfaceId) {
  const world = SURFACES[surfaceId];
  const terrain = buildTerrain(world.terrain);
  return {
    world,
    terrain,
    rover: createRover(LANDER_X + 80, terrain),
    battery: world.battery,
    sites: world.sites.map((site) => ({ ...site, found: false, sampled: false })),
    rings: [],
    scanCooldown: 0,
    time: 0,
  };
}

export function sampledCount(expedition) {
  return expedition.sites.filter((site) => site.sampled).length;
}

function nearSite(expedition) {
  return expedition.sites.find((site) => site.found && !site.sampled && Math.abs(site.x - expedition.rover.x) < REACH) ?? null;
}

function atLander(expedition) {
  return Math.abs(expedition.rover.x - LANDER_X) < REACH;
}

/** What E would do now, for the prompt bar. */
export function expeditionAction(expedition) {
  const site = nearSite(expedition);
  if (site) return { verb: 'SAMPLE', name: site.name, detail: `+${site.data} data`, ready: true };
  if (atLander(expedition)) {
    const done = sampledCount(expedition);
    return { verb: 'LIFT OFF', name: `back to orbit over ${expedition.world.world}`, detail: `${done} of ${expedition.sites.length} sites sampled`, ready: true };
  }
  const { rover } = expedition;
  const waiting = expedition.sites
    .filter((s) => s.found && !s.sampled)
    .sort((a, b) => Math.abs(a.x - rover.x) - Math.abs(b.x - rover.x))[0];
  if (waiting) {
    const dx = waiting.x - rover.x;
    return { verb: 'DRIVE', name: `${dx > 0 ? '→' : '←'}  ${waiting.name}`, detail: `${metres(dx)}  ·  +${waiting.data} data`, ready: false, tone: 'teal' };
  }
  if (expedition.sites.some((s) => !s.found)) return { verb: 'SCAN', name: 'find what is buried here', detail: 'press Space', ready: false, tone: 'muted' };
  return { verb: 'RETURN', name: '←  the lander', detail: `${metres(LANDER_X - rover.x)}  ·  then lift off`, ready: false, tone: 'muted' };
}

function metres(dx) {
  return `${Math.round(Math.abs(dx) / 10) * 10} m`;
}

/**
 * One step of the landing. `controls` is { drive, hop, scan, act }. Pushes 'found', 'sample',
 * 'hop' and 'scan' events for the game to answer; returns 'liftoff' or 'recall' when it ends.
 */
export function updateExpedition(expedition, controls, dt, events) {
  expedition.time += dt;
  expedition.scanCooldown = Math.max(0, expedition.scanCooldown - dt);
  const drain = 1 + (controls.drive ? 0.35 : 0);
  expedition.battery = Math.max(0, expedition.battery - drain * dt);

  if (driveRover(expedition.rover, controls, expedition.terrain, expedition.world.gravity, dt)) {
    expedition.battery = Math.max(0, expedition.battery - 1.2);
    events.push({ type: 'hop' });
  }
  if (controls.scan && expedition.scanCooldown === 0) {
    expedition.scanCooldown = 1.6;
    expedition.battery = Math.max(0, expedition.battery - 0.6);
    expedition.rings.push({ x: expedition.rover.x, y: expedition.rover.y, radius: 0 });
    events.push({ type: 'scan' });
  }
  for (const ring of expedition.rings) {
    ring.radius += SCAN_SPEED * dt;
    for (const site of expedition.sites) {
      if (!site.found && Math.abs(site.x - ring.x) < Math.min(ring.radius, SCAN_REACH)) {
        site.found = true;
        events.push({ type: 'found', site });
      }
    }
  }
  expedition.rings = expedition.rings.filter((ring) => ring.radius < SCAN_REACH + 60);

  if (controls.act) {
    const site = nearSite(expedition);
    if (site) {
      site.sampled = true;
      events.push({ type: 'sample', site });
    } else if (atLander(expedition)) {
      return 'liftoff';
    }
  }
  return expedition.battery <= 0 ? 'recall' : null;
}
