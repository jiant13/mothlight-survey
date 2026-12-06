// The ground line of a landing strip: a seeded height profile the rover drives over, flattened
// around the lander so it always sets down level.
import { makeNoise1D } from '../core/random.js';
import { LANDER_X, SURFACE_WIDTH } from './surfaceSites.js';

const STEP = 8;
export const GROUND_LEVEL = 560;

/** Builds the height profile for one world's terrain settings. */
export function buildTerrain({ seed, amplitude, roughness }) {
  const broad = makeNoise1D(seed);
  const fine = makeNoise1D(seed + 101);
  const heights = [];
  for (let x = 0; x <= SURFACE_WIDTH; x += STEP) {
    const flatten = Math.min(1, Math.abs(x - LANDER_X) / 260);
    const h = (broad(x * roughness) - 0.5) * amplitude * 2 + (fine(x * roughness * 5) - 0.5) * amplitude * 0.35;
    heights.push(GROUND_LEVEL - h * flatten);
  }
  return {
    heights,
    /** The ground's y at a horizontal position, smoothly between samples. */
    heightAt(x) {
      const clamped = Math.max(0, Math.min(SURFACE_WIDTH, x));
      const i = Math.floor(clamped / STEP);
      const f = (clamped - i * STEP) / STEP;
      const a = heights[i];
      const b = heights[Math.min(heights.length - 1, i + 1)];
      return a + (b - a) * f;
    },
    /** The ground's slope angle at a position, for tilting the rover. */
    slopeAt(x) {
      return Math.atan2(this.heightAt(x + 12) - this.heightAt(x - 12), 24);
    },
    step: STEP,
  };
}
