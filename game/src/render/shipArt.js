// Wick, the survey moth: a cream hull with a lantern engine for an abdomen, four sail wings
// veined like a moth's, feathered sensor antennae and a teal visor. The sails light up and the
// lantern throws a long flame when it burns, so thrust always reads on screen.

function wing(ctx, points, fill, edge) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) {
    const [cx, cy, x, y] = points[i];
    ctx.quadraticCurveTo(cx, cy, x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function veins(ctx, from, tips) {
  ctx.strokeStyle = 'rgba(255,230,180,0.45)';
  ctx.lineWidth = 1;
  for (const [x, y] of tips) {
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
}

function flameCone(ctx, power, time) {
  if (power <= 0.02) return;
  const flicker = 0.85 + Math.sin(time * 47) * 0.1 + Math.sin(time * 31) * 0.05;
  const length = (26 + 46 * power) * flicker;
  const g = ctx.createLinearGradient(-20, 0, -20 - length, 0);
  g.addColorStop(0, `rgba(255,250,220,${0.95 * power})`);
  g.addColorStop(0.25, `rgba(255,190,90,${0.85 * power})`);
  g.addColorStop(1, 'rgba(255,90,40,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-18, -6);
  ctx.quadraticCurveTo(-20 - length * 0.5, -9 * power, -20 - length, 0);
  ctx.quadraticCurveTo(-20 - length * 0.5, 9 * power, -18, 6);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws Wick at a screen point, nose along `angle`. `flame` is 0..1 (main burn), `braking`
 * puffs the wingtip retro jets, `scale` sizes it for the chart or the title screen.
 */
export function drawWick(ctx, x, y, angle, { flame = 0, braking = false, time = 0, scale = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const halo = ctx.createRadialGradient(-14, 0, 2, -14, 0, 40 + flame * 30);
  halo.addColorStop(0, `rgba(255,190,90,${0.35 + flame * 0.4})`);
  halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-90, -60, 140, 120);
  flameCone(ctx, flame, time);

  const sail = `rgba(${Math.round(70 + flame * 60)},${Math.round(200 + flame * 30)},${Math.round(190 + flame * 20)},${0.55 + flame * 0.3})`;
  for (const side of [-1, 1]) {
    wing(ctx, [[-4, 4 * side], [-30, 30 * side, -16, 34 * side], [-2, 26 * side, -10, 6 * side]], 'rgba(60,150,170,0.6)', 'rgba(255,200,120,0.85)');
    wing(ctx, [[6, 4 * side], [-6, 44 * side, -26, 40 * side], [-8, 18 * side, 2, 6 * side]], sail, '#ffc874');
    veins(ctx, [4, 5 * side], [[-22, 36 * side], [-10, 34 * side], [-2, 22 * side]]);
    ctx.fillStyle = 'rgba(255,214,140,0.9)';
    ctx.beginPath();
    ctx.arc(-14, 30 * side, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffcf7a';
  ctx.beginPath();
  ctx.ellipse(-14, 0, 9, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f1ead8';
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.quadraticCurveTo(14, -9, -4, -7);
  ctx.quadraticCurveTo(-10, 0, -4, 7);
  ctx.quadraticCurveTo(14, 9, 22, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,50,40,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(4, -7);
  ctx.lineTo(4, 7);
  ctx.stroke();
  ctx.fillStyle = '#5fe6d2';
  ctx.beginPath();
  ctx.ellipse(14, 0, 4.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f6e3b8';
  ctx.lineWidth = 1.4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(18, 3 * side);
    ctx.quadraticCurveTo(30, 8 * side, 36, 15 * side);
    ctx.stroke();
    for (let k = 0; k < 4; k += 1) {
      const t = 0.35 + k * 0.17;
      const px = 18 + (36 - 18) * t;
      const py = (3 + (15 - 3) * t) * side;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 3, py + 4 * side);
      ctx.stroke();
    }
  }

  if (braking) {
    ctx.fillStyle = 'rgba(200,240,255,0.8)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(-20, 40 * side, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
