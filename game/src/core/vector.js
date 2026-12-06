// Small 2D helpers for positions and velocities kept as plain {x, y} objects.

export function length(x, y) {
  return Math.hypot(x, y);
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Eases 0..1 out, fast first and gentle at the end. */
export function easeOut(t) {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) ** 3;
}

/** The shortest signed turn from angle `from` to angle `to`, in radians. */
export function angleBetween(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
