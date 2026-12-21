// ASHLINE main: season state machine — season map, takeoff, delivery stage
// (land or cargo drop), the priced ash decision, return landing, debrief with
// grade, recorder trace and refit shop, then the next of nine sorties.
// Keyboard and mouse steering, synthesized audio, localStorage career.
import { islandTowns, townById, sortiePlan, bushPlanes, refitDefinitions, featDefinitions } from './data.js';
import { ashFrontStateAt, stripStatus, ashDensityAt, divertOptions } from './ashFront.js';
import { newEngineState, ingestionStep, ingestionWarning } from './engineIngestion.js';
import { newDamageState, ashErosionWear, landingWear, repairCost, repairAll } from './damageModel.js';
import { fuelPlanForSortie, fuelBurnStep, fuelWarning } from './fuelPlan.js';
import { manifestTotals, loadCheck, dropAccuracyGrade } from './cargoManifest.js';
import { advanceTownAirQuality, deliveryImprovesAir, seasonAirScore } from './townAirQuality.js';
import { buyRefit, refitEffects } from './refitCatalog.js';
import { gradeLanding, gradeDrop } from './landingGrade.js';
import { newFlightRecorder, recorderSample, recorderSummary } from './flightRecorder.js';
import { newCareerStats, careerLogEntry, checkFeats, featName } from './careerLog.js';
import { windAt, crosswindComponent, crabAngleDeg } from './crosswindModel.js';
import { radioLinesForSortie, pushRadioLine } from './radioLog.js';
import { turnaroundPlan, performTurnaround } from './maintenanceTurnaround.js';
import { drawSkyAndSea, drawVolcano, drawIslandTown, drawAshPlumeWall, drawStripPerspective, drawTargetRing } from './renderWorld.js';
import { drawBushPlane } from './renderAircraft.js';
import { drawCompassTape, drawObjectiveBanner, drawFlightInstruments, drawMiniMap } from './hud.js';
import { drawSeasonMap, drawAshDecisionCard, drawDebrief } from './screens.js';
import { startAudio, engineSound, chirp, deliveryChime } from './audio.js';

const W = 1280, H = 800;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
window.addEventListener('error', (e) => { document.title = 'ERROR: ' + e.message; });

const S = {
  screen: 'map', sortieIndex: 0, credits: 900, planeId: 'kestrel',
  ownedRefits: [], towns: islandTowns.map((t) => ({ ...t })),
  damage: newDamageState(), engine: newEngineState(),
  stats: newCareerStats(), log: [], featsEarned: [],
  flight: null, debrief: null, tSec: 0, paused: false,
};
const plane = () => bushPlanes.find((p) => p.id === S.planeId);
const sortie = () => sortiePlan[Math.min(8, S.sortieIndex)];
const fronts = () => ashFrontStateAt(S.sortieIndex);
const effects = () => refitEffects(S.ownedRefits);
const homeTown = () => S.towns.find((t) => t.home);
const destTown = () => S.towns.find((t) => t.id === (S.flight?.destId ?? sortie().to));

function saveCareer() {
  if (shot) return;
  try {
    localStorage.setItem('ashline-career', JSON.stringify({
      sortieIndex: S.sortieIndex, credits: S.credits, planeId: S.planeId,
      ownedRefits: S.ownedRefits, towns: S.towns, damage: S.damage,
      stats: S.stats, log: S.log, featsEarned: S.featsEarned,
    }));
  } catch { /* private mode */ }
}
function loadCareer() {
  if (shot) return;
  try {
    const raw = localStorage.getItem('ashline-career');
    if (!raw) return;
    const saved = JSON.parse(raw);
    Object.assign(S, saved);
    if (S.sortieIndex >= 9) S.sortieIndex = 8;
  } catch { /* fresh season */ }
}

function planForCurrentSortie() {
  const cargo = manifestTotals(sortie());
  const fx = effects();
  const fuelPlan = fuelPlanForSortie({
    home: homeTown(), destination: destTown(), plane: plane(),
    cargoKg: cargo.totalKg, burnMul: fx.burnMul, fuelBonusLitres: fx.fuelBonusLitres,
  });
  const load = loadCheck({ plane: plane(), cargoKg: cargo.totalKg, fuelWeightKg: fuelPlan.fuelWeightKg, cargoBonusKg: fx.cargoBonusKg });
  return { cargo, fuelPlan, load };
}

function startSortie() {
  const { cargo, fuelPlan, load } = planForCurrentSortie();
  const dest = destTown();
  const wind = windAt({ sortieIndex: S.sortieIndex, ashDensity: ashDensityAt(dest, fronts()) });
  S.flight = {
    stage: 1, destId: sortie().to, distanceKm: 8.6, altFt: 1500, speedKt: 104,
    headingDeg: bearing(homeTown(), dest), throttle: 0.68, bankDeg: 0, pitchDeg: 0,
    vsiFpm: 0, lateralM: 0, fuelLitres: fuelPlan.plannedLitres, fuelCapacity: fuelPlan.capacityLitres,
    reserveLitres: fuelPlan.divertReserveLitres, cargo, cargoKg: cargo.totalKg,
    cargoCapacityKg: load.capacityKg, wind, crosswindKt: crosswindComponent(wind, 90, effects().crosswindMul),
    recorder: newFlightRecorder(), radioLines: [], decision: null, decisionDone: !sortie().ashDecision,
    options: null, payFraction: 1, cargoFraction: 1, sampleTimer: 0, message: '', messageTimer: 0,
    aqiBefore: dest.aqi, ashDensity: ashDensityAt(dest, fronts()),
  };
  S.flight.radioLines = radioLinesForSortie({ town: dest, status: stripStatus(dest, fronts()), aqi: dest.aqi, windKt: S.flight.crosswindKt });
  S.screen = 'fly';
  startAudio(); chirp(660, 0.1);
}
function bearing(a, b) {
  return (Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI + 360) % 360;
}

function openAshDecision() {
  const f = S.flight, dest = destTown();
  f.options = divertOptions({ destination: dest, fronts: fronts(), cargoKg: f.cargoKg, fuelLitres: f.fuelLitres, pay: sortie().pay });
  S.screen = 'decision';
  chirp(440, 0.16);
}
function chooseAshOption(choice) {
  const f = S.flight, o = f.options, dest = destTown();
  f.decisionDone = true;
  if (choice === 1) {
    f.decision = 'PUSHED THROUGH THE ASH';
    S.stats.pushThroughs += 1;
    f.ashDensity = Math.max(0.72, o.density);
    S.engine = { ...S.engine, filterClogPct: Math.min(100, S.engine.filterClogPct + o.pushThrough.clogGainPct * 0.55) };
    S.damage = ashErosionWear(S.damage, o.density, 9, effects().wearMulByPart);
    f.radioLines = pushRadioLine(f.radioLines, `${dest.name}: brave or foolish, we will take it — sweeping the strip now.`);
  } else {
    f.decision = `DIVERTED AROUND THE PLUME TO ${o.divertAround.alternateName.toUpperCase()}`;
    S.stats.diverts += 1;
    f.payFraction = o.divertAround.payFraction;
    f.cargoFraction = 0.45;
    f.fuelLitres = Math.max(6, f.fuelLitres - o.divertAround.extraFuelLitres);
    const town = S.towns.find((t) => t.id === dest.id);
    town.aqi = Math.min(320, town.aqi + o.divertAround.aqiWorsening);
    f.destId = o.divertAround.alternate;
    f.ashDensity = 0.08;
    f.distanceKm = Math.max(3.4, f.distanceKm);
    f.radioLines = pushRadioLine(f.radioLines, `${o.divertAround.alternateName}: clear strip, wind light, come on in.`);
  }
  S.screen = 'fly';
  chirp(880, 0.12);
}

function finishDeliveryStage(grade, metrics, deliveredFraction) {
  const f = S.flight, dest = destTown(), fx = effects();
  const cargoDeliveredKg = Math.round(f.cargoKg * deliveredFraction * f.cargoFraction);
  const filtersDelivered = Math.round(f.cargo.filtersKg * deliveredFraction * f.cargoFraction);
  const town = S.towns.find((t) => t.id === sortie().to);
  const { town: improved, improvement } = deliveryImprovesAir(town, filtersDelivered);
  Object.assign(town, improved);
  f.delivery = { grade, metrics, cargoDeliveredKg, improvement, aqiBefore: f.aqiBefore, aqiAfter: town.aqi };
  f.stage = 2;
  f.destId = 'port-vesskar';
  f.distanceKm = 8.2; f.altFt = Math.max(f.altFt, 1250); f.speedKt = 102; f.lateralM = 0;
  f.headingDeg = bearing(dest, homeTown());
  f.cargoKg = 0;
  f.ashDensity = 0.1;
  f.radioLines = pushRadioLine(f.radioLines, `Port Vesskar tower: cargo away, bring her home, wind ${f.crosswindKt.toFixed(0)} kt.`);
  deliveryChime();
}
function finishSortie(landingGrade, metrics) {
  const f = S.flight, fx = effects();
  const payEarned = Math.round(sortie().pay * f.payFraction * fx.payMul);
  S.credits += payEarned;
  S.stats.deliveries += 1;
  S.stats.townsServed = Math.min(9, S.stats.deliveries);
  S.stats.creditsEarned += payEarned;
  S.stats.filtersKgDelivered += Math.round(f.cargo.filtersKg * f.cargoFraction);
  S.stats.waterKgDelivered += Math.round(f.cargo.waterKg * f.cargoFraction);
  S.stats.mailKgDelivered += Math.round(f.cargo.mailKg * f.cargoFraction);
  S.stats.aqiImproved += f.delivery?.improvement ?? 0;
  S.stats.bestGrade = Math.max(S.stats.bestGrade, landingGrade.score, f.delivery?.grade.score ?? 0);
  if (landingGrade.score >= 92) S.stats.greasedLandings += 1;
  if (f.crosswindKt >= 13) S.stats.crosswindLandings += 1;
  S.stats.bestClogHome = Math.min(S.stats.bestClogHome, Math.round(S.engine.filterClogPct));
  S.stats.lowestFuelHome = Math.min(S.stats.lowestFuelHome, Math.round(f.fuelLitres));
  if (Object.values(S.damage).every((v) => v >= 97)) S.stats.undamagedSorties += 1;
  S.stats.refitsOwned = S.ownedRefits.length;
  const decisionText = f.decision ?? (sortie().kind === 'drop' ? 'CARGO DROPPED ON THE MARKERS' : 'DELIVERED AND LANDED');
  S.log.push(careerLogEntry(sortie(), {
    townName: townById(sortie().to).name, decision: decisionText,
    cargoKg: f.delivery?.cargoDeliveredKg ?? 0, gradeScore: landingGrade.score,
    gradeLabel: landingGrade.label, pay: payEarned,
  }));
  const { earned, newlyEarned } = checkFeats(S.stats, S.featsEarned);
  S.featsEarned = earned;
  for (const id of newlyEarned) S.log.push(`★ Feat earned: ${featName(id)}`);
  const plan = turnaroundPlan({ engine: S.engine, damage: S.damage, turnaroundMul: fx.turnaroundMul });
  const turned = performTurnaround(S.engine, plan);
  S.engine = turned.engine;
  S.debrief = {
    grade: landingGrade, metrics, payEarned, decisionText,
    cargoDeliveredKg: f.delivery?.cargoDeliveredKg ?? 0,
    aqiBefore: f.delivery?.aqiBefore ?? 0, aqiAfter: f.delivery?.aqiAfter ?? 0,
    recorder: f.recorder, turnaroundNote: turned.note,
    shopStart: (S.sortieIndex * 3) % 13,
  };
  S.sortieIndex += 1;
  // ash fronts advance; town air worsens where the plume sits
  S.towns = advanceTownAirQuality(S.towns, fronts(), ashDensityAt);
  S.screen = 'debrief';
  engineSound(0, false);
  saveCareer();
}

const keys = {};
let mouseBank = 0, mousePitch = 0;
addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault();
  startAudio();
  if (S.screen === 'map') {
    if (e.key === 'Enter') startSortie();
    if (['1', '2', '3'].includes(e.key)) { S.planeId = bushPlanes[Number(e.key) - 1].id; chirp(720, 0.08); }
  } else if (S.screen === 'decision') {
    if (e.key === '1') chooseAshOption(1);
    if (e.key === '2') chooseAshOption(2);
  } else if (S.screen === 'debrief') {
    if (e.key === 'Enter') { S.screen = S.sortieIndex >= 9 ? 'map' : 'map'; if (S.sortieIndex >= 9) resetSeason(); }
    if (e.key.toLowerCase() === 'r') {
      const res = repairAll(S.damage, S.credits);
      S.damage = res.damage; S.credits = res.credits; saveCareer();
    }
    if (/^[1-6]$/.test(e.key)) buyShopRefit(Number(e.key) - 1);
  } else if (S.screen === 'fly') {
    if (e.key === ' ') tryDropCargo();
    if (e.key.toLowerCase() === 'p') S.paused = !S.paused;
  }
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouseBank = ((e.clientX - r.left) / r.width - 0.5) * 2;
  mousePitch = ((e.clientY - r.top) / r.height - 0.5) * 2;
});
canvas.addEventListener('click', (e) => {
  startAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * W;
  if (S.screen === 'map') startSortie();
  else if (S.screen === 'decision') chooseAshOption(x < W / 2 ? 1 : 2);
  else if (S.screen === 'debrief') { S.screen = 'map'; if (S.sortieIndex >= 9) resetSeason(); }
});
function resetSeason() {
  S.sortieIndex = 0; S.towns = islandTowns.map((t) => ({ ...t }));
  S.stats = newCareerStats(); S.log = []; S.featsEarned = []; S.damage = newDamageState();
  S.engine = newEngineState(); saveCareer();
}
function buyShopRefit(slot) {
  const shop = shopRefits();
  const refit = shop[slot];
  if (!refit) return;
  const res = buyRefit(S.ownedRefits, S.credits, refit.id);
  S.ownedRefits = res.ownedIds; S.credits = res.credits;
  S.stats.refitsOwned = S.ownedRefits.length;
  if (res.bought) chirp(990, 0.12);
  saveCareer();
}
function shopRefits() {
  const start = S.debrief?.shopStart ?? 0;
  return Array.from({ length: 6 }, (_, i) => refitDefinitions[(start + i) % refitDefinitions.length]);
}

function tryDropCargo() {
  const f = S.flight;
  if (!f || f.stage !== 1 || sortie().kind !== 'drop') return;
  if (f.distanceKm > 1.6) { f.message = 'TOO FAR — WAIT FOR THE MARKERS'; f.messageTimer = 2; return; }
  const distanceM = Math.round(Math.abs(f.lateralM) * 2.4 + f.distanceKm * 260);
  const grade = gradeDrop({ distanceM, altitudeFt: f.altFt, speedKt: f.speedKt });
  const acc = dropAccuracyGrade(distanceM, effects().dropAccuracy);
  finishDeliveryStage(grade, { touchdownM: distanceM, sinkFpm: 0, centrelineM: Math.round(f.lateralM), crosswindKt: Math.round(f.crosswindKt), speedKt: Math.round(f.speedKt) }, acc.fraction);
}
function touchdown() {
  const f = S.flight;
  const metrics = {
    touchdownM: Math.max(20, Math.round(120 + (0.35 - f.distanceKm) * 420 + Math.abs(f.lateralM))),
    sinkFpm: Math.max(60, Math.round(Math.abs(Math.min(0, f.vsiFpm)) + (f.speedKt > 78 ? 260 : 90))),
    centrelineM: Math.round(Math.abs(f.lateralM) / 3),
    crosswindKt: Math.round(f.crosswindKt), speedKt: Math.round(f.speedKt),
  };
  const grade = gradeLanding(metrics);
  S.damage = landingWear(S.damage, { sinkFpm: metrics.sinkFpm, crosswindKt: f.crosswindKt, roughStrip: plane().roughStrip }, effects().wearMulByPart);
  if (f.stage === 1) finishDeliveryStage(grade, metrics, 1);
  else finishSortie(grade, metrics);
}

function updateFlight(dt) {
  const f = S.flight;
  if (!f || S.paused) return;
  const fx = effects();
  const turn = (keys['arrowleft'] || keys['a'] ? -1 : 0) + (keys['arrowright'] || keys['d'] ? 1 : 0) + mouseBank * 0.55;
  const pitchIn = (keys['arrowup'] ? 1 : 0) + (keys['arrowdown'] ? -1 : 0) - mousePitch * 0.4;
  if (keys['w']) f.throttle = Math.min(1, f.throttle + dt * 0.45);
  if (keys['s']) f.throttle = Math.max(0.12, f.throttle - dt * 0.45);
  f.bankDeg += ((Math.max(-1, Math.min(1, turn)) * 34) - f.bankDeg) * Math.min(1, dt * 3.2);
  f.pitchDeg += ((Math.max(-1, Math.min(1, pitchIn)) * 9) - f.pitchDeg) * Math.min(1, dt * 2.6);
  const power = S.engine.powerPct / 100;
  const targetSpeed = 52 + f.throttle * 82 * power - f.pitchDeg * 1.5;
  f.speedKt += (targetSpeed - f.speedKt) * Math.min(1, dt * 0.55);
  f.vsiFpm = f.pitchDeg * 95 + (f.throttle - 0.52) * 620 - (f.speedKt < 62 ? 420 : 0);
  f.altFt = Math.max(0, f.altFt + f.vsiFpm * dt / 60);
  f.headingDeg = (f.headingDeg + f.bankDeg * dt * 0.32 + 360) % 360;
  f.lateralM += (f.bankDeg * 1.15 + f.crosswindKt * 0.55) * dt;
  f.lateralM *= (1 - dt * 0.08);
  f.distanceKm -= f.speedKt * 0.0044 * dt;
  const dtMinutes = dt * 0.4;
  const density = f.stage === 1 ? f.ashDensity * (f.decision ? 1 : 0.55 + 0.45 * Math.max(0, 1 - f.distanceKm / 8.6)) : 0.08;
  S.engine = ingestionStep(S.engine, {
    ashDensity: density, throttle: f.throttle, dtMinutes,
    clogRateMul: fx.clogRateMul / plane().filterRating, tempMul: fx.tempMul, powerFloor: fx.powerFloor,
  });
  if (density > 0.3) S.damage = ashErosionWear(S.damage, density, dtMinutes * 0.5, fx.wearMulByPart);
  f.fuelLitres = fuelBurnStep(f.fuelLitres, { throttle: f.throttle, dtMinutes, cargoKg: f.cargoKg, burnMul: fx.burnMul });
  f.sampleTimer -= dt;
  if (f.sampleTimer <= 0) {
    f.sampleTimer = 0.45;
    recorderSample(f.recorder, S.tSec, { altFt: f.altFt, speedKt: f.speedKt, clogPct: S.engine.filterClogPct, tempC: S.engine.intakeTempC, crosswindKt: f.crosswindKt });
  }
  if (f.messageTimer > 0) f.messageTimer -= dt;
  engineSound(f.throttle, true);
  // ash decision moment
  if (f.stage === 1 && !f.decisionDone && f.distanceKm < 3.9) { openAshDecision(); return; }
  // arrivals
  const landingStage = f.stage === 2 || sortie().kind === 'land' || f.decision?.startsWith('DIVERTED');
  if (landingStage) {
    if (f.altFt <= 4 && f.distanceKm < 0.85) { touchdown(); return; }
    if (f.distanceKm <= 0.12) {
      if (f.altFt < 300 && f.speedKt < 92) { f.altFt = 0; touchdown(); return; }
      f.distanceKm = 2.6; f.altFt = Math.max(f.altFt, 850);
      f.message = 'GO AROUND — TOO HIGH / TOO FAST'; f.messageTimer = 2.6;
      f.radioLines = pushRadioLine(f.radioLines, `${destTown().name}: go around, the strip will wait.`);
    }
  } else if (f.distanceKm <= 0) {
    // flew past the markers without dropping
    const grade = gradeDrop({ distanceM: 420, altitudeFt: f.altFt, speedKt: f.speedKt });
    finishDeliveryStage(grade, { touchdownM: 420, sinkFpm: 0, centrelineM: Math.round(f.lateralM), crosswindKt: Math.round(f.crosswindKt), speedKt: Math.round(f.speedKt) }, 0.2);
  }
  if (f.altFt <= 0 && f.distanceKm >= 0.85) {
    // ditched short: heavy arrival, damage, stage still completes
    f.vsiFpm = -900; touchdown();
  }
}

function drawFlightScene() {
  const f = S.flight, dest = destTown();
  const horizon = drawSkyAndSea(ctx, W, H, S.tSec);
  drawVolcano(ctx, W * 0.255, horizon + 16, 0.88, S.tSec);
  drawIslandTown(ctx, W * 0.08, horizon + 118, 0.78, 0.08, 3);
  const density = f.stage === 1 ? f.ashDensity : 0.06;
  drawIslandTown(ctx, W * 0.70, horizon + 66, 1.22, density, sortie().n + 2);
  drawIslandTown(ctx, W * 0.94, horizon + 150, 0.66, 0.15, 7);
  if (density > 0.22) drawAshPlumeWall(ctx, W * 0.72, horizon + 58, 520, 272, S.tSec, Math.min(1, density + 0.18));
  const landingStage = f.stage === 2 || sortie().kind === 'land' || f.decision?.startsWith('DIVERTED');
  if (landingStage) {
    drawStripPerspective(ctx, W, H, { lateralM: f.lateralM, ashCover: density, distanceKm: f.distanceKm });
  } else {
    drawTargetRing(ctx, W / 2 - f.lateralM * 2.2, horizon + 196, 92, S.tSec);
  }
  // ash specks in the slipstream when inside the plume
  if (density > 0.35) {
    ctx.fillStyle = 'rgba(165,160,150,0.65)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 181 + S.tSec * 260) % W, y = (i * 97 + S.tSec * 130) % H;
      ctx.fillRect(x, y, 3.2, 2);
    }
  }
  // plane shadow on the sea
  ctx.fillStyle = 'rgba(8,60,80,0.3)';
  ctx.beginPath(); ctx.ellipse(W / 2 + 26, H * 0.88, 150, 17, 0, 0, 7); ctx.fill();
  drawBushPlane(ctx, W / 2, H * 0.665, 1.04, {
    bankDeg: f.bankDeg, pitchDeg: f.pitchDeg, propAngle: S.tSec * 42,
    livery: plane().id === 'petrel' ? '#1f7a8c' : plane().id === 'albatross' ? '#e07b24' : '#f26430',
    cargoPod: f.stage === 1,
  });
  drawCompassTape(ctx, W, f.headingDeg);
  const objective = f.stage === 1
    ? (sortie().kind === 'drop' && !f.decision?.startsWith('DIVERTED')
      ? `SORTIE ${sortie().n} · DROP ${f.cargoKg} kg OVER ${dest.name.toUpperCase()} MARKERS`
      : `SORTIE ${sortie().n} · DELIVER ${f.cargoKg} kg TO ${dest.name.toUpperCase()}`)
    : `RETURN · LAND AT PORT VESSKAR`;
  const sub = f.stage === 1
    ? `${dest.strip} · ${stripStatus(dest, fronts())} · town air AQI ${Math.round(dest.aqi)} · ${f.decision ?? 'ash decision ahead if the plume covers the strip'}`
    : `filter clog ${Math.round(S.engine.filterClogPct)}% · fuel ${Math.round(f.fuelLitres)} L · grade the arrival`;
  drawObjectiveBanner(ctx, W, objective, sub);
  drawFlightInstruments(ctx, {
    altFt: f.altFt, speedKt: f.speedKt, vsiFpm: f.vsiFpm, throttle: f.throttle,
    engine: S.engine, destName: dest.name, destAqi: dest.aqi, distanceKm: Math.max(0, f.distanceKm),
    crosswindKt: f.crosswindKt, crabDeg: crabAngleDeg(f.crosswindKt, f.speedKt),
    damage: S.damage, fuelLitres: f.fuelLitres, fuelCapacity: f.fuelCapacity,
    reserveLitres: f.reserveLitres, cargo: f.cargo, cargoKg: f.cargoKg, cargoCapacityKg: f.cargoCapacityKg,
    radioLines: f.radioLines,
    warning: f.messageTimer > 0 ? f.message : (ingestionWarning(S.engine) || fuelWarning(f.fuelLitres, f.reserveLitres)),
  });
  drawMiniMap(ctx, 1064, 470, 202, 150, S.towns, fronts(), dest.id, {
    x: homeTown().x + (dest.x - homeTown().x) * Math.max(0, 1 - f.distanceKm / 8.6),
    y: homeTown().y + (dest.y - homeTown().y) * Math.max(0, 1 - f.distanceKm / 8.6),
  });
  if (S.paused) drawObjectiveBanner(ctx, W, 'PAUSED — P to resume', '');
}

function render() {
  ctx.clearRect(0, 0, W, H);
  if (S.screen === 'map') {
    const { cargo, fuelPlan, load } = planForCurrentSortie();
    drawSeasonMap(ctx, W, H, {
      credits: S.credits, sortieIndex: S.sortieIndex, sortie: sortie(),
      towns: S.towns, fronts: fronts(), destination: destTown(),
      statusOf: (t) => stripStatus(t, fronts()), cargo, fuelPlan, load,
      planes: bushPlanes, plane: plane(), stats: S.stats, log: S.log,
      featsEarned: S.featsEarned, meanAqi: seasonAirScore(S.towns),
    });
  } else if (S.screen === 'fly' || S.screen === 'decision') {
    drawFlightScene();
    if (S.screen === 'decision') {
      const dest = destTown();
      const front = fronts().reduce((a, b) => (ashDensityAt(dest, [a]) > ashDensityAt(dest, [b]) ? a : b));
      drawAshDecisionCard(ctx, W, H, {
        options: S.flight.options, destName: dest.name, destStrip: dest.strip,
        destAqi: dest.aqi, frontName: front.name,
      });
    }
  } else if (S.screen === 'debrief') {
    const d = S.debrief;
    drawDebrief(ctx, W, H, {
      sortie: sortiePlan[Math.min(8, S.sortieIndex - 1)], destName: townById(sortiePlan[Math.min(8, S.sortieIndex - 1)].to).name,
      decisionText: d.decisionText, payEarned: d.payEarned, credits: S.credits,
      grade: d.grade, metrics: d.metrics, cargoDeliveredKg: d.cargoDeliveredKg,
      aqiBefore: d.aqiBefore, aqiAfter: d.aqiAfter, recorder: d.recorder,
      recorderSummary: recorderSummary(d.recorder), turnaroundNote: d.turnaroundNote,
      shopRefits: shopRefits(), ownedRefits: S.ownedRefits,
      featsEarned: S.featsEarned, featNames: featDefinitions.map((f) => f.name),
      featsEarnedNames: S.featsEarned.map(featName), log: S.log,
      repairQuoteCr: repairCost(S.damage), seasonDone: S.sortieIndex >= 9,
    });
  }
}

// Deterministic screenshot staging (?shot=map|approach|decision|debrief).
function stageShot(name) {
  S.sortieIndex = 3; // sortie 4, Kettra under the north vent plume
  S.credits = 2140;
  S.ownedRefits = ['ash-filter-1', 'tundra-tyres', 'cargo-rack'];
  S.stats = { ...newCareerStats(), deliveries: 3, townsServed: 3, bestGrade: 88, filtersKgDelivered: 310, waterKgDelivered: 370, mailKgDelivered: 115, aqiImproved: 41, creditsEarned: 1580, refitsOwned: 3 };
  S.log = [
    'Sortie 1 → Tavola: DELIVERED AND LANDED · 245 kg · grade 84 · +483 cr',
    'Sortie 2 → Miren Cay: CARGO DROPPED ON THE MARKERS · 200 kg · grade 91 · +529 cr',
    'Sortie 3 → Solmar: DELIVERED AND LANDED · 330 kg · grade 88 · +644 cr',
  ];
  S.featsEarned = ['first-delivery', 'greased', 'refit-3'];
  S.towns = islandTowns.map((t) => ({ ...t, aqi: t.aqi + (t.id === 'kettra' ? 26 : t.id === 'halden' ? 18 : 6) }));
  if (name === 'map') { S.screen = 'map'; return; }
  startSortie();
  const f = S.flight;
  f.distanceKm = 2.4; f.altFt = 760; f.speedKt = 88; f.throttle = 0.52;
  f.bankDeg = -7; f.pitchDeg = -3; f.vsiFpm = -420; f.lateralM = 14;
  f.fuelLitres = 132;
  S.engine = { filterClogPct: 41, intakeTempC: 63, powerPct: 85, ashMinutes: 6 };
  S.damage = { propeller: 86, engine: 90, wings: 92, tail: 97, landingGear: 88, cargoPod: 95, instruments: 93 };
  f.ashDensity = 0.78;
  for (let i = 0; i < 90; i++) {
    recorderSample(f.recorder, i * 2, {
      altFt: 1500 - i * 8 + Math.sin(i / 6) * 90, speedKt: 104 - i * 0.18,
      clogPct: 6 + i * 0.4, tempC: 34 + i * 0.34, crosswindKt: 9 + Math.sin(i / 9) * 5,
    });
  }
  if (name === 'approach') { S.screen = 'fly'; return; }
  if (name === 'decision') { openAshDecision(); return; }
  if (name === 'debrief') {
    f.decision = 'PUSHED THROUGH THE ASH';
    f.delivery = { cargoDeliveredKg: 255, improvement: 21, aqiBefore: 169, aqiAfter: 148 };
    S.sortieIndex = 4;
    S.log.push('Sortie 4 → Kettra: PUSHED THROUGH THE ASH · 255 kg · grade 87 · +736 cr');
    S.featsEarned = ['first-delivery', 'push-through', 'greased', 'refit-3', 'aqi-hero'];
    S.debrief = {
      grade: gradeLanding({ touchdownM: 132, sinkFpm: 210, centrelineM: 3, crosswindKt: 16, speedKt: 60 }),
      metrics: { touchdownM: 132, sinkFpm: 210, centrelineM: 3, crosswindKt: 16, speedKt: 60 },
      payEarned: 736, decisionText: 'PUSHED THROUGH THE ASH', cargoDeliveredKg: 255,
      aqiBefore: 169, aqiAfter: 148, recorder: f.recorder,
      turnaroundNote: 'Filter cleaned, ash washed off — 19 min turnaround',
      shopStart: 0,
    };
    S.screen = 'debrief';
  }
}

loadCareer();
if (shot) stageShot(shot);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  S.tSec += dt;
  if (S.screen === 'fly' && !shot) updateFlight(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
