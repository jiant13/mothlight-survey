// Names in the dark: a label beside each body saying as much as Wick knows (a blip, a name, or
// what a survey would give), placed in whichever corner keeps clear of the instruments, and
// edge markers that point to the lights the clues named.
import { PALETTE, VIEW, font } from '../config.js';
import { distance } from '../core/vector.js';
import { BODIES, KIND_LABEL, bodyById, surveyGains } from '../world/sector.js';
import { KNOWS } from '../mission/missionState.js';
import { SAFE_FRAME, insideScreen, overlapsHud } from './layout.js';

// Below-right first, then above, then level with the body, then the same on the left.
const CORNERS = [[1, 1], [1, -1], [1, 0], [-1, 1], [-1, -1], [-1, 0]];

/** Distances are shown in light-seconds: 100 world units to one. */
export function lightSeconds(units) {
  return `${(units / 100).toFixed(units < 1000 ? 1 : 0)} ls`;
}

function labelLines(body, level, mission) {
  if (level === KNOWS.sensed) {
    return mission.pointed.has(body.id)
      ? [{ text: 'SIGNAL', tone: 'amber' }, { text: 'scan to identify', tone: 'muted' }]
      : [{ text: 'UNKNOWN MASS', tone: 'muted' }, { text: 'scan to identify', tone: 'faint' }];
  }
  const lines = [{ text: body.name.toUpperCase(), tone: 'ink' }, { text: KIND_LABEL[body.kind], tone: 'muted' }];
  if (body.kind === 'carrier') lines.push({ text: 'dock: refuel, file data', tone: 'teal' });
  else if (level === KNOWS.charted) lines.push({ text: 'unscanned', tone: 'faint' });
  else if (level === KNOWS.scanned) lines.push({ text: surveyGains(body, mission.fuelMax).join('  ·  '), tone: 'teal' });
  else lines.push({ text: '✓ surveyed', tone: 'faint' });
  return lines;
}

function measure(ctx, lines) {
  let w = 0;
  lines.forEach((line, index) => {
    ctx.font = index === 0 ? font(15, 700) : font(12, 600);
    w = Math.max(w, ctx.measureText(line.text).width);
  });
  return { w: Math.ceil(w), h: 19 + (lines.length - 1) * 16 };
}

/** Picks the first spot around the body whose label clears the instruments and the edges. */
function placeLabel(sx, sy, edge, size) {
  const side = (edge - 6) / 0.72 + 6;
  let fallback = null;
  for (const [qx, qy] of CORNERS) {
    const ax = sx + qx * (qy === 0 ? side : edge);
    const ay = sy + qy * edge;
    const lx = qx > 0 ? ax + 18 : ax - 18 - size.w;
    const ly = qy > 0 ? ay + 14 : qy < 0 ? ay - 14 - size.h : ay + 10;
    const place = { qx, qy, ax, ay, lx, ly };
    fallback ??= place;
    const rect = { x: lx - 4, y: ly - 6, w: size.w + 8, h: size.h + 10 };
    if (insideScreen(rect, VIEW.width, VIEW.height) && !overlapsHud(rect)) return place;
  }
  return fallback;
}

/** One body's label on a short leader line; `scale` is the view's zoom. */
export function drawBodyLabel(ctx, body, sx, sy, mission, focused, scale = 1) {
  const level = mission.knowledge[body.id];
  if (level <= KNOWS.unknown) return;
  const lines = labelLines(body, level, mission);
  const size = measure(ctx, lines);
  const edge = body.radius * scale * 0.72 + 6;
  const { qx, qy, ax, ay, lx, ly } = placeLabel(sx, sy, edge, size);
  const ruleY = qy >= 0 ? ly - 5 : ly + size.h + 3;
  const near = qx > 0 ? lx - 4 : lx + size.w + 4;
  const far = qx > 0 ? lx + Math.min(size.w, 56) : lx + size.w - Math.min(size.w, 56);
  ctx.strokeStyle = focused ? PALETTE.amber : 'rgba(200,210,240,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(near, ruleY);
  ctx.lineTo(far, ruleY);
  ctx.stroke();
  ctx.textBaseline = 'top';
  let y = ly;
  lines.forEach((line, index) => {
    ctx.font = index === 0 ? font(15, 700) : font(12, 600);
    ctx.fillStyle = line.tone === 'ink' ? PALETTE.ink : PALETTE[line.tone];
    ctx.fillText(line.text, lx, y);
    y += index === 0 ? 19 : 16;
  });
}

/** Where a ray from the open frame's centre toward a point leaves that frame. */
function frameExit(angle) {
  const cx = (SAFE_FRAME.left + SAFE_FRAME.right) / 2;
  const cy = (SAFE_FRAME.top + SAFE_FRAME.bottom) / 2;
  const hw = (SAFE_FRAME.right - SAFE_FRAME.left) / 2;
  const hh = (SAFE_FRAME.bottom - SAFE_FRAME.top) / 2;
  const r = Math.min(hw / Math.abs(Math.cos(angle) || 1e-6), hh / Math.abs(Math.sin(angle) || 1e-6));
  return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, cx, cy };
}

/** Chevrons on the open frame's edge pointing to named-but-distant lights, with distances. */
export function drawNavMarkers(ctx, mission, ship, camera, scale = 1) {
  for (const body of BODIES) {
    const isTarget = mission.target === body.id;
    if (!isTarget && !(mission.pointed.has(body.id) && mission.knowledge[body.id] < KNOWS.surveyed)) continue;
    const sx = (body.x - camera.x) * scale;
    const sy = (body.y - camera.y) * scale;
    if (sx > SAFE_FRAME.left && sy > SAFE_FRAME.top && sx < SAFE_FRAME.right && sy < SAFE_FRAME.bottom) continue;
    const frame = frameExit(0);
    const angle = Math.atan2(sy - frame.cy, sx - frame.cx);
    const exit = frameExit(angle);
    const tone = isTarget ? PALETTE.amber : PALETTE.teal;
    ctx.save();
    ctx.translate(exit.x, exit.y);
    ctx.rotate(angle);
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-6, -9);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-6, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const known = mission.knowledge[body.id] >= KNOWS.scanned;
    const text = `${known ? body.name : 'Signal'}  ${lightSeconds(distance(ship, body))}`;
    ctx.font = font(12, 700);
    const w = ctx.measureText(text).width;
    const tx = Math.min(SAFE_FRAME.right - w, Math.max(SAFE_FRAME.left, exit.x - Math.cos(angle) * (w / 2 + 20) - w / 2));
    const ty = Math.min(SAFE_FRAME.bottom - 14, Math.max(SAFE_FRAME.top, exit.y - Math.sin(angle) * 20 - 7));
    ctx.fillStyle = tone;
    ctx.textBaseline = 'top';
    ctx.fillText(text, tx, ty);
  }
}

export function targetBody(mission) {
  return mission.target ? bodyById(mission.target) : null;
}
