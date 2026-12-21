// fuelPlan: every sortie is planned before takeoff — leg fuel, divert reserve
// around the plume, and the weight fuel adds against cargo and takeoff run.
export function legDistanceKm(a, b) { return Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 1.9); }
export function fuelPlanForSortie({ home, destination, plane, cargoKg, burnMul = 1, fuelBonusLitres = 0 }) {
  const outKm = legDistanceKm(home, destination);
  const roundKm = outKm * 2;
  const burnPerKm = (0.52 + cargoKg / 2600) * burnMul;
  const tripLitres = Math.round(roundKm * burnPerKm);
  const divertReserveLitres = Math.round(outKm * 0.34 + 24);
  const capacityLitres = plane.fuelLitres + fuelBonusLitres;
  const plannedLitres = Math.min(capacityLitres, tripLitres + divertReserveLitres);
  return {
    outKm, roundKm, tripLitres, divertReserveLitres, capacityLitres, plannedLitres,
    marginLitres: plannedLitres - tripLitres,
    fuelWeightKg: Math.round(plannedLitres * 0.72),
    feasible: tripLitres + divertReserveLitres <= capacityLitres,
  };
}
export function fuelBurnStep(fuelLitres, { throttle, dtMinutes, cargoKg, burnMul = 1 }) {
  const perMinute = (0.55 + throttle * 1.5 + cargoKg / 2400) * burnMul;
  return Math.max(0, fuelLitres - perMinute * dtMinutes);
}
export function fuelWarning(fuelLitres, reserveLitres) {
  if (fuelLitres <= reserveLitres * 0.4) return 'FUEL CRITICAL';
  if (fuelLitres <= reserveLitres) return 'INTO DIVERT RESERVE';
  return '';
}
