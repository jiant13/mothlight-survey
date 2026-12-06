// Where the interface sits on the 1280x800 screen, so world labels and edge markers can keep
// out of its way. Every number is on the 8px grid, 24px from the screen edge.

/** The flight view's zoom: world units shown per screen pixel is 1 / FLIGHT_ZOOM. */
export const FLIGHT_ZOOM = 0.72;

/** Screen rectangles the instruments cover in flight. */
export const HUD_ZONES = [
  { name: 'resources', x: 24, y: 24, w: 688, h: 80 },
  { name: 'objective', x: 840, y: 24, w: 416, h: 72 },
  { name: 'log', x: 936, y: 112, w: 320, h: 388 },
  { name: 'chart', x: 24, y: 584, w: 304, h: 192 },
  { name: 'prompt', x: 328, y: 720, w: 624, h: 64 },
  { name: 'controls', x: 1088, y: 648, w: 168, h: 128 },
];

/** The open part of the screen, inside which edge markers are placed. */
export const SAFE_FRAME = { left: 40, top: 128, right: 912, bottom: 600 };

export function overlapsHud(rect) {
  return HUD_ZONES.some((zone) => rect.x < zone.x + zone.w && rect.x + rect.w > zone.x && rect.y < zone.y + zone.h && rect.y + rect.h > zone.y);
}

export function insideScreen(rect, width, height) {
  return rect.x >= 8 && rect.y >= 8 && rect.x + rect.w <= width - 8 && rect.y + rect.h <= height - 8;
}
