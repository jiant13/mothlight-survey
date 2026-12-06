// The survey log down the right side: every find, newest first, with its day, what it was and
// what it gave. The newest entry glows for a moment when it lands.
import { FONT, PALETTE, VIEW, font } from '../config.js';
import { KIND_COLOR, MARGIN, caption, drawPanel, fitText } from './panel.js';

export const LOG_BOX = { w: 320, entryH: 68, rows: 5 };

/** Draws the log panel; `freshAge` is seconds since the newest entry arrived. */
export function drawSurveyLog(ctx, mission, freshAge, top = 112, rows = LOG_BOX.rows) {
  const x = VIEW.width - MARGIN - LOG_BOX.w;
  const h = 48 + rows * LOG_BOX.entryH;
  drawPanel(ctx, x, top, LOG_BOX.w, h, 'SURVEY LOG');
  const finds = mission.log.filter((entry) => entry.kind !== 'carrier').length;
  caption(ctx, `${finds} FIND${finds === 1 ? '' : 'S'}`, x + LOG_BOX.w - 16, top + 14, PALETTE.amber, 'right');

  const entries = mission.log.slice(0, rows);
  if (entries.length === 0) {
    ctx.font = font(13, 500);
    ctx.fillStyle = PALETTE.muted;
    ctx.textBaseline = 'top';
    ctx.fillText('Nothing logged yet.', x + 16, top + 52);
    ctx.fillText('Scan near a world, then survey it.', x + 16, top + 72);
    return;
  }
  entries.forEach((entry, index) => {
    const y = top + 40 + index * LOG_BOX.entryH;
    if (index === 0 && freshAge < 1.6) {
      ctx.fillStyle = `rgba(255,182,72,${0.16 * (1 - freshAge / 1.6)})`;
      ctx.fillRect(x + 1, y, LOG_BOX.w - 2, LOG_BOX.entryH);
    }
    if (index > 0) {
      ctx.fillStyle = 'rgba(150,172,230,0.12)';
      ctx.fillRect(x + 16, y, LOG_BOX.w - 32, 1);
    }
    drawEntry(ctx, entry, x + 16, y + 10, LOG_BOX.w - 32);
  });
}

function drawEntry(ctx, entry, x, y, width) {
  ctx.fillStyle = KIND_COLOR[entry.kind] ?? PALETTE.ink;
  ctx.beginPath();
  ctx.arc(x + 5, y + 8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.textBaseline = 'top';
  ctx.font = font(11, 700, FONT.mono);
  ctx.fillStyle = PALETTE.faint;
  ctx.textAlign = 'right';
  ctx.fillText(`DAY ${entry.day}`, x + width, y + 2);
  ctx.textAlign = 'left';
  ctx.font = font(14, 700);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(fitText(ctx, entry.title, width - 72), x + 18, y);
  ctx.font = font(12, 500);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(fitText(ctx, entry.note, width - 18), x + 18, y + 19);
  ctx.font = font(12, 700);
  ctx.fillStyle = PALETTE.teal;
  ctx.fillText(fitText(ctx, entry.gains.join('  ·  '), width - 18), x + 18, y + 37);
}
