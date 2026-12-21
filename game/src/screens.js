// screens: the season map (ash fronts closing strips, route, career log,
// cargo manifest, fuel plan, aircraft choice), the priced ash decision card,
// and the debrief sheet (landing grade, flight-recorder trace, refit shop,
// feats, season log). Bright paper-and-sea styling throughout.
import { panel, label, gaugeBar } from './hud.js';
import { aqiBand, aqiColour } from './townAirQuality.js';
import { recorderTracePoints } from './flightRecorder.js';

function paperPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(255,251,240,0.97)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c8b490'; ctx.lineWidth = 1.6; ctx.stroke();
}
function chip(ctx, text, x, y, bg, fg = '#ffffff') {
  ctx.font = 'bold 11px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(x, y, w, 19, 9); ctx.fill();
  label(ctx, text, x + w / 2, y + 14, fg, 11, 'center');
  return w;
}

export function drawSeasonMap(ctx, w, h, s) {
  const sea = ctx.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, '#aee3f2'); sea.addColorStop(1, '#5fb8c9');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, w, h);
  // header
  ctx.fillStyle = '#0d3a52'; ctx.fillRect(0, 0, w, 76);
  label(ctx, 'ASHLINE', 26, 38, '#ffd166', 34);
  label(ctx, 'filters · water · mail to the Vesskar island towns, ahead of the volcano ash', 196, 36, '#dff4ff', 16, 'left', 'normal');
  label(ctx, `9 sorties · 18 stages · 3 ash fronts · 18 refits · 20 feats`, 196, 60, '#9fd8f2', 13);
  label(ctx, `${s.credits} cr`, w - 26, 38, '#ffd166', 26, 'right');
  label(ctx, `sortie ${Math.min(9, s.sortieIndex + 1)} of 9 · season day ${s.sortieIndex + 1}`, w - 26, 62, '#9fd8f2', 13, 'right', 'normal');
  // map board
  const mx0 = 22, my0 = 92, mw = 742, mh = 566;
  paperPanel(ctx, mx0, my0, mw, mh);
  const mx = (tx) => mx0 + 26 + (tx / 100) * (mw - 52);
  const my = (ty) => my0 + 30 + (ty / 100) * (mh - 62);
  // sea shading + compass rose
  ctx.fillStyle = '#bdeaf4';
  ctx.beginPath(); ctx.roundRect(mx0 + 8, my0 + 8, mw - 16, mh - 16, 10); ctx.fill();
  label(ctx, 'N ↑', mx0 + mw - 44, my0 + 34, '#0d3a52', 16, 'center');
  label(ctx, 'VESSKAR ARCHIPELAGO — MT VESSKAR ASH SEASON', mx0 + 22, my0 + 32, '#0d3a52', 14);
  // ash fronts as grey sheets with named labels
  for (const f of s.fronts) {
    const fx = mx(f.x), fy = my(f.y), fr = f.radius * (mw - 52) / 100;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = 'rgba(168,163,154,0.5)';
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * fr * 0.55, fy + Math.sin(a) * fr * 0.4, fr * 0.52, fr * 0.36, a, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(150,145,136,0.62)';
    ctx.beginPath(); ctx.ellipse(fx, fy, fr * 0.78, fr * 0.56, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(110,104,96,0.75)'; ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.ellipse(fx, fy, fr, fr * 0.72, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    const labelOff = { 'north-vent': [86, -58], 'trade-wind': [108, 30], 'rim-front': [-58, 6] }[f.id] ?? [0, 0];
    label(ctx, f.name.toUpperCase(), fx + labelOff[0], fy + labelOff[1], '#3d3a34', 12, 'center');
    label(ctx, f.origin, fx + labelOff[0], fy + labelOff[1] + 16, '#57534c', 11, 'center', 'normal');
  }
  // volcano marker
  const vx = mx(46), vy = my(20);
  ctx.fillStyle = '#4c9a52';
  ctx.beginPath(); ctx.moveTo(vx - 52, vy + 34); ctx.lineTo(vx, vy - 44); ctx.lineTo(vx + 52, vy + 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff7a26';
  ctx.beginPath(); ctx.ellipse(vx, vy - 42, 13, 5, 0, 0, 7); ctx.fill();
  label(ctx, 'MT VESSKAR', vx + 22, vy + 26, '#ffffff', 12, 'center');
  // route home -> destination
  const home = s.towns.find((t) => t.home), dest = s.destination;
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
  ctx.beginPath(); ctx.moveTo(mx(home.x), my(home.y));
  ctx.quadraticCurveTo((mx(home.x) + mx(dest.x)) / 2, Math.min(my(home.y), my(dest.y)) - 46, mx(dest.x), my(dest.y));
  ctx.stroke(); ctx.setLineDash([]);
  label(ctx, `SORTIE ${s.sortie.n}: ${s.sortie.kind === 'drop' ? 'CARGO DROP' : 'LAND & UNLOAD'}`, mx(home.x) + 128, my(home.y) - 16, '#c63a2e', 13, 'center');
  // islands + towns + status chips + AQI
  for (const t of s.towns) {
    const x = mx(t.x), y = my(t.y);
    ctx.fillStyle = '#f2dfae';
    ctx.beginPath(); ctx.ellipse(x, y, 34, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = s.statusOf(t) === 'CLOSED' ? '#8a9274' : '#3e9e57';
    ctx.beginPath(); ctx.ellipse(x, y - 3, 29, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fffdf4';
    for (let i = 0; i < 5; i++) ctx.fillRect(x - 16 + i * 7, y - 9 - (i % 2) * 3, 5, 5);
    ctx.fillStyle = t.home ? '#e4572e' : '#0d3a52';
    ctx.beginPath(); ctx.arc(x, y - 4, 4, 0, 7); ctx.fill();
    label(ctx, t.name, x, y + 30, '#0d3a52', 13, 'center');
    label(ctx, `AQI ${Math.round(t.aqi)}`, x, y + 45, aqiColour(t.aqi), 11, 'center');
    const status = s.statusOf(t);
    if (status !== 'OPEN') {
      chip(ctx, status, x - 30, y - 38, status === 'CLOSED' ? '#c63a2e' : '#e07b24');
    } else if (t.id === dest.id) {
      chip(ctx, 'DESTINATION', x - 42, y - 38, '#1f7a8c');
    }
  }
  // right column: next sortie, manifest, fuel plan
  const rx = 782, rw = 476;
  paperPanel(ctx, rx, 92, rw, 252);
  label(ctx, `NEXT SORTIE ${s.sortie.n} — ${dest.name.toUpperCase()}`, rx + 18, 122, '#0d3a52', 18);
  label(ctx, s.sortie.note, rx + 18, 144, '#5c7180', 13, 'left', 'normal');
  label(ctx, `pay ${s.sortie.pay} cr · ${s.sortie.kind === 'drop' ? 'drop over the markers' : 'land on ' + dest.strip} · then fly home`, rx + 18, 164, '#5c7180', 13, 'left', 'normal');
  label(ctx, 'CARGO MANIFEST', rx + 18, 192, '#e07b24', 13);
  const rows = [
    ['Air filters', s.cargo.filtersKg, '#1f7a8c'], ['Bottled water', s.cargo.waterKg, '#3f9be0'], ['Mail sacks', s.cargo.mailKg, '#f2b134'],
  ];
  rows.forEach(([name, kg, colour], i) => {
    const y = 204 + i * 26;
    label(ctx, name, rx + 18, y + 10, '#173a4d', 13, 'left', 'normal');
    ctx.fillStyle = 'rgba(13,58,82,0.12)';
    ctx.beginPath(); ctx.roundRect(rx + 150, y, 210, 12, 6); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.roundRect(rx + 150, y, Math.min(210, kg * 1.15), 12, 6); ctx.fill();
    label(ctx, `${kg} kg`, rx + rw - 18, y + 11, '#173a4d', 13, 'right');
  });
  label(ctx, `total ${s.cargo.totalKg} kg of ${s.load.capacityKg} kg · takeoff roll ${s.load.takeoffRollM} m · climb ${s.load.climbFpm} fpm`, rx + 18, 292, '#173a4d', 13);
  label(ctx, 'FUEL PLAN', rx + 18, 318, '#e07b24', 13);
  label(ctx, `${s.fuelPlan.roundKm} km round trip · burn ${s.fuelPlan.tripLitres} L · divert reserve ${s.fuelPlan.divertReserveLitres} L · uplift ${s.fuelPlan.plannedLitres} L of ${s.fuelPlan.capacityLitres} L`, rx + 18, 338, '#173a4d', 12.5, 'left', 'normal');
  // aircraft choice
  paperPanel(ctx, rx, 356, rw, 150);
  label(ctx, 'ISLAND BUSH PLANE  (keys 1–3)', rx + 18, 384, '#0d3a52', 15);
  s.planes.forEach((p, i) => {
    const y = 396 + i * 36, selected = p.id === s.plane.id;
    ctx.fillStyle = selected ? '#ffe9c9' : 'rgba(13,58,82,0.06)';
    ctx.beginPath(); ctx.roundRect(rx + 12, y, rw - 24, 32, 9); ctx.fill();
    if (selected) { ctx.strokeStyle = '#e07b24'; ctx.lineWidth = 2; ctx.stroke(); }
    label(ctx, `${i + 1}  ${p.name}`, rx + 24, y + 21, '#173a4d', 14);
    label(ctx, `${p.role} · ${p.cruiseKt} kt · cargo ${p.maxCargoKg} kg · filter ×${p.filterRating}`, rx + rw - 24, y + 21, '#5c7180', 12, 'right', 'normal');
  });
  // career log
  paperPanel(ctx, rx, 518, rw, 140);
  label(ctx, `SEASON LOG — ${s.stats.deliveries} delivered · feats ${s.featsEarned.length}/20 · mean town AQI ${s.meanAqi}`, rx + 18, 544, '#0d3a52', 13);
  const logLines = s.log.length ? s.log.slice(-4) : ['No sorties flown yet. The towns are watching the plume, and the strip.'];
  logLines.forEach((line, i) => label(ctx, line.length > 74 ? line.slice(0, 73) + '…' : line, rx + 18, 570 + i * 22, '#40586a', 11.5, 'left', 'normal'));
  // footer
  ctx.fillStyle = '#0d3a52'; ctx.fillRect(0, h - 64, w, 64);
  label(ctx, 'ENTER  take off', 26, h - 24, '#ffd166', 18);
  label(ctx, 'steer ←→ / A D or mouse · pitch ↑↓ · throttle W/S · SPACE drop cargo · 1/2 ash decision · P pause', 230, h - 24, '#dff4ff', 14, 'left', 'normal');
  // season progress dots
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i < s.sortieIndex ? '#57d977' : i === s.sortieIndex ? '#ffd166' : 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(w - 260 + i * 26, h - 30, 8, 0, 7); ctx.fill();
    label(ctx, String(i + 1), w - 260 + i * 26, h - 26, '#0d3a52', 11, 'center');
  }
}

export function drawAshDecisionCard(ctx, w, h, s) {
  const o = s.options;
  const cw = 820, ch = 372, x = (w - cw) / 2, y = 196;
  ctx.fillStyle = 'rgba(13,40,58,0.45)'; ctx.fillRect(0, 0, w, h);
  paperPanel(ctx, x, y, cw, ch);
  ctx.fillStyle = '#c63a2e';
  ctx.beginPath(); ctx.roundRect(x, y, cw, 56, 14); ctx.fill();
  ctx.fillRect(x, y + 40, cw, 16);
  label(ctx, `⚠ ASH OVER ${s.destName.toUpperCase()} — ${s.frontName.toUpperCase()}`, w / 2, y + 37, '#ffffff', 21, 'center');
  label(ctx, `${s.destStrip} is under the plume (ash ${Math.round(o.density * 100)}%). Town air ${Math.round(s.destAqi)} — ${aqiBand(s.destAqi)}. Priced before you commit:`, w / 2, y + 84, '#40586a', 14, 'center', 'normal');
  const colW = (cw - 54) / 2;
  // push through
  const px = x + 18, py = y + 104;
  ctx.fillStyle = '#fff1e6';
  ctx.beginPath(); ctx.roundRect(px, py, colW, 196, 12); ctx.fill();
  ctx.strokeStyle = '#e07b24'; ctx.lineWidth = 2.4; ctx.stroke();
  label(ctx, '1  PUSH THROUGH THE ASH', px + colW / 2, py + 34, '#b34a12', 18, 'center');
  const pushLines = [
    `deliver all ${o.pushThrough.cargoDeliveredKg} kg · full pay`,
    `filter clog +${o.pushThrough.clogGainPct}% · intake +${o.pushThrough.intakeTempRiseC}°C`,
    `part damage risk ${o.pushThrough.damageRiskPct}% (prop, wings, engine)`,
    `${s.destName} air improves −${o.pushThrough.aqiImprovement} AQI`,
    'land on the ash-covered strip, crosswind gusting',
  ];
  pushLines.forEach((line, i) => label(ctx, line, px + colW / 2, py + 66 + i * 27, '#40586a', 14, 'center', 'normal'));
  // divert
  const dx = x + 36 + colW;
  ctx.fillStyle = '#e8f6f8';
  ctx.beginPath(); ctx.roundRect(dx, py, colW, 196, 12); ctx.fill();
  ctx.strokeStyle = '#1f7a8c'; ctx.lineWidth = 2.4; ctx.stroke();
  label(ctx, '2  DIVERT AROUND THE PLUME', dx + colW / 2, py + 34, '#14586a', 18, 'center');
  const divertLines = [
    `land clear at ${o.divertAround.alternateName} · 45% pay`,
    `extra fuel ${o.divertAround.extraFuelLitres} L · +${o.divertAround.extraMinutes} min`,
    `only ${o.divertAround.cargoDeliveredKg} kg forwarded by boat`,
    `${s.destName} air worsens +${o.divertAround.aqiWorsening} AQI while it waits`,
    `filter clog +${o.divertAround.clogGainPct}% · engine stays clean`,
  ];
  divertLines.forEach((line, i) => label(ctx, line, dx + colW / 2, py + 66 + i * 27, '#40586a', 14, 'center', 'normal'));
  label(ctx, 'press 1 or 2 — the radio is waiting, the plume is not', w / 2, y + ch - 24, '#0d3a52', 15, 'center');
}

export function drawDebrief(ctx, w, h, s) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#aee3f2'); bg.addColorStop(1, '#7cc7d4');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0d3a52'; ctx.fillRect(0, 0, w, 72);
  label(ctx, `DEBRIEF — SORTIE ${s.sortie.n} TO ${s.destName.toUpperCase()}`, 26, 46, '#ffd166', 26);
  label(ctx, `${s.decisionText} · +${s.payEarned} cr · balance ${s.credits} cr`, w - 26, 46, '#dff4ff', 16, 'right', 'normal');
  // grade card
  paperPanel(ctx, 22, 92, 330, 300);
  label(ctx, 'LANDING GRADE', 42, 124, '#e07b24', 14);
  label(ctx, String(s.grade.score), 42, 196, '#0d3a52', 76);
  label(ctx, s.grade.label, 170, 196, '#1f7a8c', 24);
  const metricRows = [
    ['touchdown point', `${s.metrics.touchdownM} m`, s.grade.parts.touchdown],
    ['sink rate', `${s.metrics.sinkFpm} fpm`, s.grade.parts.sink],
    ['centreline', `${s.metrics.centrelineM} m`, s.grade.parts.centreline],
    ['crosswind', `${s.metrics.crosswindKt} kt`, s.grade.parts.crosswind],
    ['approach speed', `${s.metrics.speedKt} kt`, s.grade.parts.speed],
  ];
  metricRows.forEach(([name, value, pts], i) => {
    const y = 232 + i * 30;
    label(ctx, name, 42, y, '#40586a', 13, 'left', 'normal');
    label(ctx, value, 236, y, '#173a4d', 13, 'right');
    label(ctx, `+${pts}`, 332, y, '#1f7a8c', 13, 'right');
  });
  label(ctx, `cargo delivered ${s.cargoDeliveredKg} kg · ${s.destName} AQI ${s.aqiBefore} → ${s.aqiAfter}`, 42, 386, '#173a4d', 13);
  // recorder trace
  paperPanel(ctx, 368, 92, 520, 300);
  label(ctx, 'FLIGHT RECORDER TRACE', 388, 124, '#e07b24', 14);
  label(ctx, `max alt ${s.recorderSummary.maxAltFt} ft · max clog ${s.recorderSummary.maxClogPct}% · max temp ${s.recorderSummary.maxTempC}°C · max xwind ${s.recorderSummary.maxCrosswindKt} kt`, 388, 146, '#40586a', 12.5, 'left', 'normal');
  const gx = 392, gy = 158, gw = 472, gh = 178;
  ctx.strokeStyle = 'rgba(13,58,82,0.25)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(gx, gy + (gh / 4) * i); ctx.lineTo(gx + gw, gy + (gh / 4) * i); ctx.stroke(); }
  const traces = [
    ['altFt', 3200, '#3f9be0', 'altitude'], ['speedKt', 170, '#57a773', 'speed'],
    ['clogPct', 100, '#e07b24', 'filter clog'], ['tempC', 120, '#c63a2e', 'intake temp'],
  ];
  traces.forEach(([key, max, colour, name], ti) => {
    const pts = recorderTracePoints(s.recorder, key, gw, gh, max);
    ctx.strokeStyle = colour; ctx.lineWidth = 2.6; ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(gx + px, gy + py) : ctx.lineTo(gx + px, gy + py)));
    ctx.stroke();
    label(ctx, name, gx + 8 + ti * 118, gy + gh + 20, colour, 12.5);
  });
  label(ctx, s.turnaroundNote, 388, 386, '#40586a', 12.5, 'left', 'normal');
  // refit shop
  paperPanel(ctx, 904, 92, 354, 300);
  label(ctx, `REFIT SHOP — 18 REFITS (${s.ownedRefits.length} fitted)`, 922, 124, '#e07b24', 13.5);
  s.shopRefits.forEach((r, i) => {
    const y = 140 + i * 41;
    const owned = s.ownedRefits.includes(r.id);
    ctx.fillStyle = owned ? '#e2f4e4' : 'rgba(13,58,82,0.06)';
    ctx.beginPath(); ctx.roundRect(918, y, 326, 36, 9); ctx.fill();
    label(ctx, `${i + 1} ${r.name}`, 930, y + 23, '#173a4d', 13);
    label(ctx, owned ? 'FITTED' : `${r.cost} cr`, 1232, y + 23, owned ? '#2e9e5b' : '#b34a12', 13, 'right');
  });
  label(ctx, 'keys 1–6 buy · more refits rotate in each sortie', 922, 386, '#5c7180', 12, 'left', 'normal');
  // feats + season log
  paperPanel(ctx, 22, 408, 620, 252);
  label(ctx, `FEATS ${s.featsEarned.length}/20`, 42, 440, '#e07b24', 14);
  s.featNames.slice(0, 20).forEach((name, i) => {
    const earned = s.featsEarnedNames.includes(name);
    const x = 42 + (i % 2) * 306, y = 466 + Math.floor(i / 2) * 19;
    label(ctx, `${earned ? '★' : '☆'} ${name}`, x, y, earned ? '#b34a12' : '#8aa0ae', 12.5, 'left', earned ? 'bold' : 'normal');
  });
  paperPanel(ctx, 658, 408, 600, 252);
  label(ctx, 'SEASON LOG', 678, 440, '#e07b24', 14);
  s.log.slice(-7).forEach((line, i) => label(ctx, line.length > 78 ? line.slice(0, 77) + '…' : line, 678, 468 + i * 26, '#40586a', 13, 'left', 'normal'));
  label(ctx, `damage repair quote ${s.repairQuoteCr} cr · press R to repair · ENTER next sortie`, 678, 646, '#173a4d', 13);
  ctx.fillStyle = '#0d3a52'; ctx.fillRect(0, h - 64, w, 64);
  label(ctx, s.seasonDone ? 'SEASON COMPLETE — ENTER to fly it again' : 'ENTER  next sortie (season map)', 26, h - 24, '#ffd166', 18);
  label(ctx, 'the ash fronts advance while you wrench — strips close, town air worsens, filters matter', 560, h - 24, '#dff4ff', 14, 'left', 'normal');
}
