// The six-wheeled rover Wick lowers to a surface: it rolls with momentum, speeds up downhill,
// tilts with the ground and can hop over a ridge on a puff of its booster.
import { clamp } from '../core/vector.js';
import { SURFACE_WIDTH } from './surfaceSites.js';

const ACCEL = 270;
const TOP_SPEED = 250;
const HOP_SPEED = 270;
const RIDE_HEIGHT = 15;

export function createRover(x, terrain) {
  return { x, y: terrain.heightAt(x) - RIDE_HEIGHT, vx: 0, vy: 0, grounded: true, tilt: 0, wheelTurn: 0, facing: 1 };
}

/** One step of driving. `controls` is { drive: -1..1, hop }; returns true if it hopped. */
export function driveRover(rover, controls, terrain, gravity, dt) {
  let hopped = false;
  const slope = terrain.slopeAt(rover.x);
  if (rover.grounded) {
    rover.vx += controls.drive * ACCEL * dt;
    rover.vx += Math.sin(slope) * gravity * 0.55 * dt;
    rover.vx *= 1 - dt * (controls.drive ? 0.5 : 1.8);
    if (controls.hop) {
      rover.vy = -HOP_SPEED;
      rover.grounded = false;
      hopped = true;
    }
  } else {
    rover.vx += controls.drive * ACCEL * 0.35 * dt;
  }
  rover.vx = clamp(rover.vx, -TOP_SPEED, TOP_SPEED);
  rover.x = clamp(rover.x + rover.vx * dt, 40, SURFACE_WIDTH - 40);
  const ground = terrain.heightAt(rover.x) - RIDE_HEIGHT;
  if (rover.grounded) {
    rover.y = ground;
  } else {
    rover.vy += gravity * dt;
    rover.y += rover.vy * dt;
    if (rover.y >= ground) {
      rover.y = ground;
      rover.vy = 0;
      rover.grounded = true;
    }
  }
  const tiltTarget = rover.grounded ? slope : rover.tilt;
  rover.tilt += (tiltTarget - rover.tilt) * Math.min(1, dt * 8);
  rover.wheelTurn += (rover.vx * dt) / 9;
  if (controls.drive) rover.facing = Math.sign(controls.drive);
  return hopped;
}
