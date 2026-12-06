// The instrument-glass look every interface panel shares: dark glass, a hairline edge, amber
// corner ticks, and small letter-spaced captions. Keeps spacing on the 8px grid.
import { PALETTE, font } from '../config.js';

export const MARGIN = 24;

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A glass panel with corner ticks; `title` puts a caption in its top-left. */
export function drawPanel(ctx, x, y, w, h, title = null) {
  roundedRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  const t = 10;
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 2, cy + dy * (t + 2));
    ctx.lineTo(cx + dx * 2, cy + dy * 2);
    ctx.lineTo(cx + dx * (t + 2), cy + dy * 2);
    ctx.stroke();
  }
  if (title) caption(ctx, title, x + 16, y + 14);
}

/** A small letter-spaced caption, the label tier of the type scale. */
export function caption(ctx, text, x, y, color = PALETTE.muted, align = 'left') {
  ctx.save();
  ctx.font = font(11, 700);
  ctx.letterSpacing = '1.6px';
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** A rounded chip holding a short value, such as a day stamp or a gain. */
export function chip(ctx, text, x, y, { color = PALETTE.teal, fill = PALETTE.tealSoft, size = 12 } = {}) {
  ctx.save();
  ctx.font = font(size, 700);
  const w = Math.ceil(ctx.measureText(text).width) + 16;
  const h = size + 10;
  roundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 8, y + h / 2 + 1);
  ctx.restore();
  return w;
}

/** Cuts text to fit a width, ending it with an ellipsis. */
export function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}

/** The colour each kind of find is marked with in the log and on the chart. */
export const KIND_COLOR = {
  carrier: '#b8c2e0',
  ice: '#9fd8ff',
  rock: '#d6a27e',
  gas: '#ffc070',
  lava: '#ff7a4a',
  ocean: '#6fe8c8',
  glass: '#c9a4ff',
  derelict: '#ff8a7a',
  relay: '#5fe6d2',
  cache: '#ffd36a',
  beacon: '#ffcf7a',
  lantern: '#ffe2a0',
};
