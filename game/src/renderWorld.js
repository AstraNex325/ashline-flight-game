// renderWorld: bright daytime Vesskar — blue sky, turquoise sea, green volcanic
// islands, white-roofed towns, Mt Vesskar's orange-rimmed cone and a grey ash
// plume wall in the distance. Never murky: ash is a place, not a filter.
export function drawSkyAndSea(ctx, w, h, tSec) {
  const horizon = h * 0.47;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#3f9be0'); sky.addColorStop(0.55, '#8fd0f5'); sky.addColorStop(1, '#dff4fd');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon + 2);
  const sea = ctx.createLinearGradient(0, horizon, 0, h);
  sea.addColorStop(0, '#57c8c2'); sea.addColorStop(0.35, '#25a8b8'); sea.addColorStop(1, '#12748f');
  ctx.fillStyle = sea; ctx.fillRect(0, horizon, w, h - horizon);
  // sun with a soft halo, upper right
  const sun = ctx.createRadialGradient(w * 0.86, h * 0.13, 8, w * 0.86, h * 0.13, 130);
  sun.addColorStop(0, 'rgba(255,244,190,0.95)'); sun.addColorStop(0.25, 'rgba(255,238,170,0.55)'); sun.addColorStop(1, 'rgba(255,238,170,0)');
  ctx.fillStyle = sun; ctx.fillRect(w * 0.86 - 140, 0, 280, 280);
  ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(w * 0.86, h * 0.13, 30, 0, 7); ctx.fill();
  // drifting fair-weather clouds
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 263 + tSec * 6) % (w + 320)) - 160, cy = 44 + (i % 3) * 52, s = 0.7 + (i % 4) * 0.22;
    cloud(ctx, cx, cy, s);
  }
  // sea sparkle
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const y = horizon + 14 + ((i * 47) % Math.max(60, h - horizon - 30));
    const x = (i * 173 + Math.sin(tSec * 0.7 + i) * 18 + w) % w;
    const len = 14 + (y - horizon) * 0.12;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  return horizon;
}
function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 58 * s, 20 * s, 0, 0, 7);
  ctx.ellipse(x - 34 * s, y + 6 * s, 36 * s, 15 * s, 0, 0, 7);
  ctx.ellipse(x + 38 * s, y + 5 * s, 40 * s, 16 * s, 0, 0, 7);
  ctx.ellipse(x + 2 * s, y - 13 * s, 34 * s, 17 * s, 0, 0, 7);
  ctx.fill();
}
// Mt Vesskar: green cone, grey ash cap, glowing orange crater rim, plume column
// bending away on the trade wind.
export function drawVolcano(ctx, x, baseY, scale, tSec) {
  const peakY = baseY - 300 * scale, halfW = 300 * scale;
  // plume column first, behind the cone top
  for (let i = 0; i < 26; i++) {
    const p = i / 26;
    const px = x + p * p * 240 * scale + Math.sin(tSec * 0.5 + i * 1.7) * 9 * scale;
    const py = peakY - 16 * scale - p * 104 * scale;
    const r = (22 + p * 52) * scale;
    ctx.fillStyle = `rgba(${186 - p * 22},${182 - p * 20},${176 - p * 16},${0.42 - p * 0.2})`;
    ctx.beginPath(); ctx.ellipse(px, py, r * 1.35, r * 0.62, -0.12, 0, 7); ctx.fill();
  }
  const cone = ctx.createLinearGradient(x - halfW, baseY, x + halfW, peakY);
  cone.addColorStop(0, '#2f7d46'); cone.addColorStop(0.55, '#4c9a52'); cone.addColorStop(0.82, '#7a7f6d'); cone.addColorStop(1, '#8d8d84');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(x - halfW, baseY);
  ctx.quadraticCurveTo(x - halfW * 0.34, baseY - 210 * scale, x - 44 * scale, peakY + 14 * scale);
  ctx.lineTo(x + 44 * scale, peakY + 14 * scale);
  ctx.quadraticCurveTo(x + halfW * 0.36, baseY - 205 * scale, x + halfW, baseY);
  ctx.closePath(); ctx.fill();
  // ash-grey upper slopes streaked down the flanks
  ctx.fillStyle = 'rgba(150,148,140,0.85)';
  ctx.beginPath();
  ctx.moveTo(x - 96 * scale, peakY + 88 * scale);
  ctx.quadraticCurveTo(x, peakY + 40 * scale, x + 100 * scale, peakY + 92 * scale);
  ctx.quadraticCurveTo(x + 40 * scale, peakY + 128 * scale, x, peakY + 108 * scale);
  ctx.quadraticCurveTo(x - 44 * scale, peakY + 130 * scale, x - 96 * scale, peakY + 88 * scale);
  ctx.fill();
  // crater with orange rim
  ctx.fillStyle = '#5d5a52'; ctx.beginPath(); ctx.ellipse(x, peakY + 14 * scale, 46 * scale, 13 * scale, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff7a26'; ctx.beginPath(); ctx.ellipse(x, peakY + 13 * scale, 34 * scale, 9 * scale, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(x, peakY + 12 * scale, 19 * scale, 5.5 * scale, 0, 0, 7); ctx.fill();
  // green gullies
  ctx.strokeStyle = 'rgba(24,92,44,0.5)'; ctx.lineWidth = 5 * scale;
  for (const dx of [-0.55, -0.28, 0.3, 0.58]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 90 * scale, peakY + 110 * scale);
    ctx.quadraticCurveTo(x + dx * 210 * scale, baseY - 90 * scale, x + dx * halfW * 0.92, baseY - 4);
    ctx.stroke();
  }
}
// A green island with sand rim, palms and a white-roofed town. ashCover 0..1
// greys the roofs and ground where the plume has settled.
export function drawIslandTown(ctx, x, y, scale, ashCover = 0, seed = 1) {
  const wHalf = 230 * scale, hHalf = 52 * scale;
  ctx.fillStyle = '#f2dfae';
  ctx.beginPath(); ctx.ellipse(x, y, wHalf, hHalf, 0, 0, 7); ctx.fill();
  const green = ashCover > 0.45 ? '#7d8f6a' : '#3e9e57';
  ctx.fillStyle = green;
  ctx.beginPath(); ctx.ellipse(x, y - 8 * scale, wHalf * 0.9, hHalf * 0.86, 0, 0, 7); ctx.fill();
  ctx.fillStyle = ashCover > 0.45 ? '#6d7f5e' : '#2f8347';
  ctx.beginPath(); ctx.ellipse(x - wHalf * 0.3, y - 20 * scale, wHalf * 0.42, hHalf * 0.62, 0, 0, 7); ctx.fill();
  // white-roofed houses
  for (let i = 0; i < 16; i++) {
    const hx = x + (((i * 67 + seed * 31) % 100) / 100 - 0.5) * wHalf * 1.45;
    const hy = y - 6 * scale - ((i * 41 + seed * 17) % 26) * scale;
    const hw = (13 + (i % 3) * 4) * scale, hh = (9 + (i % 4) * 2) * scale;
    ctx.fillStyle = ashCover > 0.4 ? '#cfc9bd' : '#fffdf4';
    ctx.fillRect(hx - hw / 2, hy - hh, hw, hh);
    ctx.fillStyle = ashCover > 0.4 ? '#8f8a80' : (i % 3 === 0 ? '#e4572e' : i % 3 === 1 ? '#1f7a8c' : '#f2b134');
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.62, hy - hh); ctx.lineTo(hx, hy - hh - 7 * scale); ctx.lineTo(hx + hw * 0.62, hy - hh);
    ctx.closePath(); ctx.fill();
  }
  // palms
  ctx.strokeStyle = '#256b38'; ctx.lineWidth = Math.max(1.4, 2.4 * scale);
  for (let i = 0; i < 9; i++) {
    const px = x + (((i * 89 + seed * 13) % 100) / 100 - 0.5) * wHalf * 1.7;
    const py = y + 6 * scale - ((i * 29) % 18) * scale, ph = (20 + (i % 3) * 6) * scale;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 3 * scale, py - ph * 0.6, px + 7 * scale, py - ph); ctx.stroke();
    for (let f = 0; f < 5; f++) {
      const a = -0.4 - f * 0.55;
      ctx.beginPath(); ctx.moveTo(px + 7 * scale, py - ph);
      ctx.quadraticCurveTo(px + 7 * scale + Math.cos(a) * 13 * scale, py - ph + Math.sin(a) * 10 * scale - 4 * scale, px + 7 * scale + Math.cos(a) * 19 * scale, py - ph + Math.sin(a) * 14 * scale + 4 * scale);
      ctx.stroke();
    }
  }
  if (ashCover > 0.05) {
    ctx.fillStyle = `rgba(150,146,138,${ashCover * 0.4})`;
    ctx.beginPath(); ctx.ellipse(x, y - 10 * scale, wHalf * 0.92, hHalf * 0.8, 0, 0, 7); ctx.fill();
  }
}
// The grey ash plume wall standing over a destination: layered soft billows,
// lit from the sunny side so it reads grey, never black.
export function drawAshPlumeWall(ctx, x, baseY, width, height, tSec, density = 0.8) {
  for (let layer = 0; layer < 3; layer++) {
    const n = 16 - layer * 3;
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1);
      const bx = x + (p - 0.5) * width * (1 - layer * 0.14) + Math.sin(tSec * 0.4 + i * 2.1 + layer) * 12;
      const by = baseY - height * (0.24 + layer * 0.3) - Math.sin(p * Math.PI) * height * 0.3;
      const r = width * (0.13 - layer * 0.02) * (0.8 + ((i * 37) % 10) / 22);
      const shade = 208 - layer * 22 - (i % 3) * 8;
      ctx.fillStyle = `rgba(${shade},${shade - 3},${shade - 8},${(0.26 + layer * 0.13) * density + 0.1})`;
      ctx.beginPath(); ctx.ellipse(bx, by, r * 1.5, r * 0.72, 0, 0, 7); ctx.fill();
    }
  }
  // falling ash streaks under the wall
  ctx.strokeStyle = 'rgba(170,166,158,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const sx = x + (((i * 53) % 100) / 100 - 0.5) * width * 0.92;
    const sy = baseY - height * 0.34 - ((i * 31 + Math.floor(tSec * 22)) % 60);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 7, sy + 26); ctx.stroke();
  }
}
// Perspective strip: coral/grass runway from the bottom of frame to a vanishing
// point shifted by lateral error, with threshold bars, centreline and cones.
export function drawStripPerspective(ctx, w, h, { lateralM = 0, ashCover = 0, distanceKm = 3 }) {
  const horizon = h * 0.47;
  const near = Math.max(0.25, Math.min(1, 1.6 - distanceKm * 0.22));
  const vx = w / 2 - lateralM * 2.2, vy = horizon + 26 * near;
  const halfNear = w * 0.21 * near, halfFar = 26 * near;
  const baseY = h + 30;
  // grass/coral apron
  ctx.fillStyle = ashCover > 0.4 ? '#8a9274' : '#46a35e';
  ctx.beginPath();
  ctx.moveTo(vx - halfNear * 2.1, baseY); ctx.lineTo(vx - halfFar * 2.6, vy);
  ctx.lineTo(vx + halfFar * 2.6, vy); ctx.lineTo(vx + halfNear * 2.1, baseY);
  ctx.closePath(); ctx.fill();
  // runway surface
  ctx.fillStyle = ashCover > 0.4 ? '#9b968c' : '#d8c9a3';
  ctx.beginPath();
  ctx.moveTo(vx - halfNear, baseY); ctx.lineTo(vx - halfFar, vy);
  ctx.lineTo(vx + halfFar, vy); ctx.lineTo(vx + halfNear, baseY);
  ctx.closePath(); ctx.fill();
  if (ashCover > 0.05) {
    ctx.fillStyle = `rgba(150,146,138,${ashCover * 0.55})`;
    ctx.beginPath();
    ctx.moveTo(vx - halfNear, baseY); ctx.lineTo(vx - halfFar, vy);
    ctx.lineTo(vx + halfFar, vy); ctx.lineTo(vx + halfNear, baseY);
    ctx.closePath(); ctx.fill();
  }
  // edge lines + threshold bars + centreline dashes
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(vx - halfNear, baseY); ctx.lineTo(vx - halfFar, vy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(vx + halfNear, baseY); ctx.lineTo(vx + halfFar, vy); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i++) {
    const p = i / 8, y = vy + (baseY - vy) * p * p, hw = halfFar + (halfNear - halfFar) * p * p;
    if (i % 2 === 0) ctx.fillRect(vx - hw * 0.045, y, hw * 0.09, 4 + p * 26);
  }
  for (let i = 0; i < 6; i++) {
    const p = 0.86, y = vy + (baseY - vy) * p * p, hw = halfFar + (halfNear - halfFar) * p * p;
    ctx.fillRect(vx - hw * 0.8 + i * hw * 0.3, y, hw * 0.16, 10);
  }
  // orange cones along the edges
  ctx.fillStyle = '#f26430';
  for (let i = 0; i < 7; i++) {
    const p = 0.12 + i * 0.13, y = vy + (baseY - vy) * p * p, hw = halfFar + (halfNear - halfFar) * p * p;
    for (const side of [-1, 1]) {
      const cxp = vx + side * hw * 1.12, s = 3 + p * 13;
      ctx.beginPath(); ctx.moveTo(cxp - s * 0.5, y); ctx.lineTo(cxp, y - s); ctx.lineTo(cxp + s * 0.5, y); ctx.closePath(); ctx.fill();
    }
  }
  return { vx, vy };
}
// Cargo drop target ring on the island clearing.
export function drawTargetRing(ctx, x, y, radius, tSec) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, 0.42);
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.62, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,207,63,0.25)';
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, 7); ctx.fill();
  ctx.restore();
  // smoke marker drifting up
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(x + i * 9 + Math.sin(tSec * 2 + i) * 3, y - 14 - i * 17, 8 + i * 3.4, 6 + i * 2.4, 0, 0, 7);
    ctx.fill();
  }
}
