// ashFront: three named volcano ash fronts creep across the Vesskar season map.
// Strips inside a front close; strips near its edge are at risk. When the
// destination strip sits under the plume, divertOptions prices both choices
// before the pilot commits: push through, or divert around.
import { ashFrontDefinitions, islandTowns, townById } from './data.js';

export function ashFrontStateAt(sortieIndex) {
  return ashFrontDefinitions.map((f) => {
    const rad = (f.headingDeg * Math.PI) / 180;
    const travelled = f.speedPerSortie * sortieIndex;
    return { ...f, x: f.x + Math.sin(rad) * travelled, y: f.y - Math.cos(rad) * travelled * 0.55, sortieIndex };
  });
}
export function ashDistanceToTown(front, town) { return Math.hypot(front.x - town.x, front.y - town.y); }
export function stripStatus(town, fronts) {
  let worst = 'OPEN';
  for (const f of fronts) {
    const d = ashDistanceToTown(f, town);
    if (d <= f.radius * 0.72) return 'CLOSED';
    if (d <= f.radius * 1.25) worst = 'AT RISK';
  }
  return worst;
}
export function ashDensityAt(town, fronts) {
  let density = 0;
  for (const f of fronts) {
    const d = ashDistanceToTown(f, town);
    density = Math.max(density, Math.max(0, 1 - d / (f.radius * 1.6)));
  }
  return Math.min(1, density);
}
export function closedStrips(fronts) {
  return islandTowns.filter((t) => !t.home && stripStatus(t, fronts) === 'CLOSED').map((t) => t.id);
}
export function nearestClearStrip(fromTown, fronts) {
  const clear = islandTowns.filter((t) => t.id !== fromTown.id && stripStatus(t, fronts) === 'OPEN');
  clear.sort((a, b) => Math.hypot(a.x - fromTown.x, a.y - fromTown.y) - Math.hypot(b.x - fromTown.x, b.y - fromTown.y));
  return clear[0] || townById('port-vesskar');
}
// The priced disaster choice. Push: full cargo and pay, but the engine eats
// ash (clog, temperature, part damage). Divert: extra fuel and time, the town
// waits in worsening air, partial credit only.
export function divertOptions({ destination, fronts, cargoKg, fuelLitres, pay }) {
  const density = ashDensityAt(destination, fronts);
  const alternate = nearestClearStrip(destination, fronts);
  const legKm = Math.hypot(alternate.x - destination.x, alternate.y - destination.y) * 1.9;
  const divertFuel = Math.round(legKm * 0.9 + 18);
  return {
    destination: destination.id, density: Math.round(density * 100) / 100,
    pushThrough: {
      label: 'PUSH THROUGH THE ASH', cargoDeliveredKg: cargoKg, payFraction: 1,
      clogGainPct: Math.round(16 + density * 34), intakeTempRiseC: Math.round(9 + density * 22),
      damageRiskPct: Math.round(10 + density * 38), aqiImprovement: Math.round(14 + density * 10),
      extraFuelLitres: 0, extraMinutes: 0,
    },
    divertAround: {
      label: 'DIVERT AROUND THE PLUME', alternate: alternate.id, alternateName: alternate.name,
      cargoDeliveredKg: Math.round(cargoKg * 0.45), payFraction: 0.45,
      clogGainPct: 3, intakeTempRiseC: 2, damageRiskPct: 2,
      aqiWorsening: Math.round(9 + density * 14), extraFuelLitres: divertFuel,
      extraMinutes: Math.round(legKm * 0.55), fuelAfterLitres: Math.max(0, fuelLitres - divertFuel),
    },
  };
}
