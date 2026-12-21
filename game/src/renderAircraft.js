// renderAircraft: the chase-view bush plane, large in frame — high wing with
// struts, spinning prop disc, big tundra tyres, belly cargo pod, orange and
// white livery. Bank and pitch come from the flight model.
export function drawBushPlane(ctx, x, y, scale, { bankDeg = 0, pitchDeg = 0, propAngle = 0, livery = '#f26430', cargoPod = true } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((bankDeg * Math.PI) / 180);
  ctx.scale(scale, scale * (1 + pitchDeg * 0.004));
  // soft shadow blob on the sea far below is drawn by the caller; here: plane.
  // tailplane + fin
  ctx.fillStyle = '#fdfdf8';
  ctx.beginPath(); ctx.moveTo(-34, 22); ctx.lineTo(-128, 2); ctx.lineTo(-134, 20); ctx.lineTo(-40, 36); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(34, 22); ctx.lineTo(128, 2); ctx.lineTo(134, 20); ctx.lineTo(40, 36); ctx.closePath(); ctx.fill();
  // fuselage, seen from behind-above: tapered body to the prop hub
  const body = ctx.createLinearGradient(-46, 0, 46, 0);
  body.addColorStop(0, '#dfe6ea'); body.addColorStop(0.42, '#ffffff'); body.addColorStop(1, '#c9d4da');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-40, 34);
  ctx.quadraticCurveTo(-48, -18, -30, -44);
  ctx.quadraticCurveTo(0, -60, 30, -44);
  ctx.quadraticCurveTo(48, -18, 40, 34);
  ctx.quadraticCurveTo(0, 52, -40, 34);
  ctx.closePath(); ctx.fill();
  // orange cheatline
  ctx.fillStyle = livery;
  ctx.beginPath();
  ctx.moveTo(-44, 8); ctx.quadraticCurveTo(0, 22, 44, 8); ctx.lineTo(42, 24); ctx.quadraticCurveTo(0, 38, -42, 24);
  ctx.closePath(); ctx.fill();
  // cabin windows (rear glazing + side panes)
  ctx.fillStyle = '#173a4d';
  ctx.beginPath(); ctx.ellipse(0, -34, 25, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(150,220,250,0.85)';
  ctx.beginPath(); ctx.ellipse(-8, -38, 12, 7, -0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#173a4d';
  ctx.beginPath(); ctx.ellipse(-36, -16, 8, 13, 0.25, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(36, -16, 8, 13, -0.25, 0, 7); ctx.fill();
  // high wing with ash-grey leading edge and orange tips
  const wing = ctx.createLinearGradient(-265, 0, 265, 0);
  wing.addColorStop(0, '#eef3f5'); wing.addColorStop(0.5, '#ffffff'); wing.addColorStop(1, '#dde6ea');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-268, -52); ctx.lineTo(-40, -66); ctx.lineTo(40, -66); ctx.lineTo(268, -52);
  ctx.lineTo(262, -30); ctx.lineTo(40, -40); ctx.lineTo(-40, -40); ctx.lineTo(-262, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(150,146,138,0.75)';
  ctx.beginPath();
  ctx.moveTo(-268, -52); ctx.lineTo(-40, -66); ctx.lineTo(40, -66); ctx.lineTo(268, -52);
  ctx.lineTo(266, -45); ctx.lineTo(-266, -45); ctx.closePath(); ctx.fill();
  ctx.fillStyle = livery;
  ctx.fillRect(-268, -52, 34, 20); ctx.fillRect(234, -52, 34, 20);
  // aileron lines + registration on the wing
  ctx.strokeStyle = 'rgba(90,110,120,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-250, -36); ctx.lineTo(-70, -44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(250, -36); ctx.lineTo(70, -44); ctx.stroke();
  ctx.fillStyle = '#28455a'; ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('VS-ASH', -150, -38);
  ctx.fillText('FILTERS · WATER · MAIL', 138, -38);
  // fin above the rear fuselage, behind the wing
  ctx.fillStyle = livery;
  ctx.beginPath(); ctx.moveTo(-13, -30); ctx.lineTo(-5, -96); ctx.lineTo(17, -98); ctx.lineTo(21, -28); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ASH', 5, -80);
  // struts
  ctx.strokeStyle = '#5b7180'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, 26); ctx.lineTo(-150, -40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, 26); ctx.lineTo(150, -40); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, 34); ctx.lineTo(-118, -42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, 34); ctx.lineTo(118, -42); ctx.stroke();
  // belly cargo pod with stencilled load
  if (cargoPod) {
    ctx.fillStyle = '#f2b134';
    ctx.beginPath();
    ctx.moveTo(-30, 40); ctx.lineTo(30, 40); ctx.quadraticCurveTo(34, 66, 16, 72);
    ctx.lineTo(-16, 72); ctx.quadraticCurveTo(-34, 66, -30, 40);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5c3d05'; ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('AIR FILTERS', 0, 58);
  }
  // landing gear legs + big tundra tyres
  ctx.strokeStyle = '#42565f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-26, 38); ctx.lineTo(-62, 84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, 38); ctx.lineTo(62, 84); ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#22282c';
    ctx.beginPath(); ctx.ellipse(side * 66, 96, 17, 23, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8fa3ad';
    ctx.beginPath(); ctx.ellipse(side * 66, 96, 7, 10, 0, 0, 7); ctx.fill();
  }
  // prop disc in front of the nose, seen edge-on from behind: translucent blur
  ctx.save();
  ctx.translate(0, -52);
  ctx.fillStyle = 'rgba(240,248,252,0.16)';
  ctx.beginPath(); ctx.ellipse(0, 0, 92, 12, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(70,90,100,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 92, 12, 0, 0, 7); ctx.stroke();
  ctx.rotate(Math.sin(propAngle) * 0.06);
  ctx.fillStyle = 'rgba(40,52,60,0.75)';
  ctx.beginPath(); ctx.ellipse(-48, 0, 44, 5.5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(48, 0, 44, 5.5, 0, 0, 7); ctx.fill();
  ctx.restore();
  ctx.restore();
}
