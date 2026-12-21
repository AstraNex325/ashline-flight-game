// hud: lit instruments over the bright scene — compass tape, ALT/SPD/HDG,
// throttle, engine temperature and power, filter-clog and town air-quality
// gauges, crosswind, per-part damage, fuel and cargo, objective banner,
// radio lines and a mini-map with the three ash fronts.
import { aqiBand, aqiColour } from './townAirQuality.js';
import { aircraftParts } from './damageModel.js';

export function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(10,38,56,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,250,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
}
export function label(ctx, text, x, y, colour = '#9fd8f2', size = 12, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour; ctx.font = `${weight} ${size}px system-ui, sans-serif`; ctx.textAlign = align;
  ctx.fillText(text, x, y);
}
export function gaugeBar(ctx, x, y, w, fraction, colour, dangerAt = null) {
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 11, 5); ctx.fill();
  ctx.fillStyle = colour;
  const fw = Math.max(0, Math.min(1, fraction)) * w;
  if (fw > 2) { ctx.beginPath(); ctx.roundRect(x, y, fw, 11, 5); ctx.fill(); }
  if (dangerAt !== null) {
    ctx.fillStyle = '#ff5a4e';
    ctx.fillRect(x + dangerAt * w - 1, y - 2, 2.4, 15);
  }
}
export function drawCompassTape(ctx, w, headingDeg) {
  const tw = 480, x = (w - tw) / 2, y = 12;
  panel(ctx, x, y, tw, 46);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 4, y + 4, tw - 8, 38, 9); ctx.clip();
  const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (let d = -70; d <= 70; d += 5) {
    const hdg = ((Math.round(headingDeg / 5) * 5 + d) % 360 + 360) % 360;
    const px = w / 2 + d * 3.1;
    ctx.strokeStyle = 'rgba(200,235,255,0.8)'; ctx.lineWidth = hdg % 45 === 0 ? 2.4 : 1.2;
    ctx.beginPath(); ctx.moveTo(px, y + 30); ctx.lineTo(px, y + (hdg % 45 === 0 ? 16 : 23)); ctx.stroke();
    if (names[hdg]) label(ctx, names[hdg], px, y + 15, hdg === 0 ? '#ffd166' : '#dff4ff', 14, 'center');
    else if (hdg % 30 === 0) label(ctx, String(hdg / 10).padStart(2, '0'), px, y + 15, '#9fd8f2', 11, 'center');
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(w / 2 - 8, y + 44); ctx.lineTo(w / 2 + 8, y + 44); ctx.lineTo(w / 2, y + 33); ctx.closePath(); ctx.fill();
  label(ctx, `HDG ${String(Math.round(headingDeg) % 360).padStart(3, '0')}°`, w / 2 + tw / 2 - 12, y + 29, '#ffd166', 15, 'right');
}
export function drawObjectiveBanner(ctx, w, text, sub) {
  const tw = Math.min(940, Math.max(40 + text.length * 10.5, sub ? 36 + sub.length * 7.4 : 0)), x = (w - tw) / 2, y = 66;
  ctx.fillStyle = 'rgba(255,250,235,0.94)';
  ctx.beginPath(); ctx.roundRect(x, y, tw, sub ? 52 : 36, 12); ctx.fill();
  ctx.strokeStyle = '#e07b24'; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, text, w / 2, y + 24, '#173a4d', 17, 'center');
  if (sub) label(ctx, sub, w / 2, y + 43, '#5c7180', 13, 'center', 'normal');
}
export function drawFlightInstruments(ctx, s) {
  // left: flight instruments
  panel(ctx, 14, 108, 202, 252);
  label(ctx, 'ALTITUDE', 28, 134); label(ctx, `${Math.round(s.altFt)} ft`, 202, 138, '#ffffff', 24, 'right');
  label(ctx, 'AIRSPEED', 28, 168); label(ctx, `${Math.round(s.speedKt)} kt`, 202, 172, '#ffffff', 24, 'right');
  label(ctx, 'VERT SPEED', 28, 198); label(ctx, `${s.vsiFpm >= 0 ? '+' : ''}${Math.round(s.vsiFpm)} fpm`, 202, 200, s.vsiFpm < -650 ? '#ff8a7a' : '#bfe9ff', 16, 'right');
  label(ctx, `THROTTLE ${Math.round(s.throttle * 100)}%`, 28, 226);
  gaugeBar(ctx, 28, 233, 174, s.throttle, '#ffd166');
  label(ctx, `ENGINE TEMP ${Math.round(s.engine.intakeTempC)}°C`, 28, 266, s.engine.intakeTempC > 78 ? '#ff8a7a' : '#9fd8f2');
  gaugeBar(ctx, 28, 273, 174, s.engine.intakeTempC / 110, s.engine.intakeTempC > 78 ? '#ff5a4e' : '#ff9e57', 0.72);
  label(ctx, `POWER ${Math.round(s.engine.powerPct)}%`, 28, 306, s.engine.powerPct < 72 ? '#ff8a7a' : '#9fd8f2');
  gaugeBar(ctx, 28, 313, 174, s.engine.powerPct / 100, s.engine.powerPct < 72 ? '#ff5a4e' : '#57d977');
  label(ctx, `DIST TO ${s.destName.toUpperCase()}`, 28, 344);
  label(ctx, `${s.distanceKm.toFixed(1)} km`, 202, 344, '#ffffff', 16, 'right');
  // right: ash systems + damage
  const rx = 1064;
  panel(ctx, rx, 108, 202, 348);
  label(ctx, 'FILTER CLOG', rx + 14, 134, s.engine.filterClogPct > 55 ? '#ff8a7a' : '#9fd8f2');
  label(ctx, `${Math.round(s.engine.filterClogPct)}%`, rx + 188, 138, '#ffffff', 22, 'right');
  gaugeBar(ctx, rx + 14, 145, 174, s.engine.filterClogPct / 100, s.engine.filterClogPct > 55 ? '#ff5a4e' : '#c9b8a3', 0.62);
  label(ctx, `${s.destName.toUpperCase()} AIR (AQI)`, rx + 14, 182);
  label(ctx, `${Math.round(s.destAqi)}`, rx + 188, 186, aqiColour(s.destAqi), 22, 'right');
  gaugeBar(ctx, rx + 14, 193, 174, s.destAqi / 300, aqiColour(s.destAqi));
  label(ctx, aqiBand(s.destAqi), rx + 14, 220, aqiColour(s.destAqi), 12);
  label(ctx, `CROSSWIND ${s.crosswindKt.toFixed(0)} kt`, rx + 14, 244);
  label(ctx, `CRAB ${s.crabDeg.toFixed(0)}°`, rx + 188, 244, '#bfe9ff', 14, 'right');
  gaugeBar(ctx, rx + 14, 251, 174, s.crosswindKt / 30, '#7fd0f5', 0.66);
  label(ctx, 'AIRFRAME — 7 PARTS', rx + 14, 284, '#ffd166');
  const partNames = { propeller: 'Propeller', engine: 'Engine', wings: 'Wings', tail: 'Tail', landingGear: 'Gear', cargoPod: 'Cargo pod', instruments: 'Instruments' };
  aircraftParts.forEach((p, i) => {
    const y = 300 + i * 21, v = s.damage[p];
    label(ctx, partNames[p], rx + 14, y + 4, '#dff4ff', 12, 'left', 'normal');
    gaugeBar(ctx, rx + 104, y - 5, 58, v / 100, v > 78 ? '#57d977' : v > 55 ? '#ffd166' : '#ff5a4e');
    label(ctx, `${Math.round(v)}`, rx + 188, y + 4, '#ffffff', 12, 'right');
  });
  // bottom left: fuel + cargo
  panel(ctx, 14, 690, 330, 96);
  label(ctx, `FUEL ${Math.round(s.fuelLitres)} L`, 28, 716);
  label(ctx, `reserve ${s.reserveLitres} L`, 330, 716, '#9fd8f2', 12, 'right', 'normal');
  gaugeBar(ctx, 28, 723, 302, s.fuelLitres / s.fuelCapacity, s.fuelLitres < s.reserveLitres ? '#ff5a4e' : '#57d977', s.reserveLitres / s.fuelCapacity);
  label(ctx, `CARGO ${s.cargoKg} kg — filters ${s.cargo.filtersKg} · water ${s.cargo.waterKg} · mail ${s.cargo.mailKg}`, 28, 756, '#dff4ff', 13);
  gaugeBar(ctx, 28, 763, 302, s.cargoKg / s.cargoCapacityKg, '#f2b134');
  // radio lines, bottom centre-left
  if (s.radioLines?.length) {
    panel(ctx, 360, 706, 560, 80, 0.72);
    s.radioLines.slice(-3).forEach((line, i) => label(ctx, '📻 ' + line, 376, 730 + i * 22, '#dff4ff', 13, 'left', 'normal'));
  }
  if (s.warning) {
    ctx.fillStyle = 'rgba(198,58,46,0.94)';
    ctx.beginPath(); ctx.roundRect(440, 128, 400, 38, 10); ctx.fill();
    label(ctx, '⚠ ' + s.warning, 640, 153, '#ffffff', 17, 'center');
  }
}
export function drawMiniMap(ctx, x, y, w, h, towns, fronts, destId, planePos) {
  panel(ctx, x, y, w, h, 0.9);
  label(ctx, 'VESSKAR — ASH FRONTS', x + 10, y + 18, '#ffd166', 11);
  const mx = (tx) => x + 10 + (tx / 100) * (w - 20);
  const my = (ty) => y + 26 + (ty / 100) * (h - 38);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 22, w - 6, h - 26, 9); ctx.clip();
  for (const f of fronts) {
    ctx.fillStyle = 'rgba(175,170,160,0.55)';
    ctx.beginPath(); ctx.ellipse(mx(f.x), my(f.y), f.radius * (w - 20) / 100, f.radius * (h - 38) / 100, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(230,220,205,0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  for (const t of towns) {
    ctx.fillStyle = t.home ? '#ffd166' : t.id === destId ? '#ff8a5c' : '#bfe9ff';
    ctx.beginPath(); ctx.arc(mx(t.x), my(t.y), t.id === destId || t.home ? 4 : 2.8, 0, 7); ctx.fill();
  }
  if (planePos) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(mx(planePos.x), my(planePos.y), 3.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#173a4d'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.restore();
}
