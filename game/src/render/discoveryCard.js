// The card that drops in when a discovery lands: a kicker, the find's name, a line about it and
// a chip for every gain. It eases in, holds, then fades so flight is never blocked.
import { PALETTE, VIEW, font } from '../config.js';
import { easeOut } from '../core/vector.js';
import { KIND_COLOR, caption, chip, drawPanel } from './panel.js';

export const CARD_SECONDS = 4.2;
const TOP = 120;
const WIDTH = 560;

/** Draws the card `age` seconds after it landed; nothing once it has run its time. */
export function drawDiscoveryCard(ctx, card, age) {
  if (!card || age > CARD_SECONDS) return;
  const enter = easeOut(age / 0.4);
  const leave = Math.min(1, (CARD_SECONDS - age) / 0.5);
  const x = (VIEW.width - WIDTH) / 2;
  const y = TOP - (1 - enter) * 24;
  ctx.save();
  ctx.globalAlpha = Math.min(enter, leave);
  drawPanel(ctx, x, y, WIDTH, 136);
  const accent = KIND_COLOR[card.kind] ?? PALETTE.amber;
  ctx.fillStyle = accent;
  ctx.fillRect(x + 1, y + 16, 3, 104);
  caption(ctx, `◆  ${card.kicker}`, x + 24, y + 18, PALETTE.amber);
  ctx.font = font(26, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.textBaseline = 'top';
  ctx.fillText(card.title, x + 24, y + 38);
  ctx.font = font(14, 500);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(card.note, x + 24, y + 72);
  let cx = x + 24;
  for (const gain of card.gains) cx += chip(ctx, gain, cx, y + 100) + 8;
  ctx.restore();
}
