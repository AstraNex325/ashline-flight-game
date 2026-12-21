// engineIngestion: ash through the intake clogs the air filter, raises intake
// temperature and strangles power. Refits (cyclone filter, sealed intake,
// bypass) change the rates; the gauges are always on the HUD.
export function newEngineState() { return { filterClogPct: 4, intakeTempC: 31, powerPct: 100, ashMinutes: 0 }; }
export function ingestionStep(engine, { ashDensity, throttle, dtMinutes, clogRateMul = 1, tempMul = 1, powerFloor = 0.55 }) {
  const clogGain = ashDensity * throttle * dtMinutes * 2.6 * clogRateMul;
  const filterClogPct = Math.min(100, engine.filterClogPct + clogGain);
  const intakeTempC = 28 + filterClogPct * 0.55 * tempMul + throttle * 14 + ashDensity * 18 * tempMul;
  const powerPct = Math.max(powerFloor * 100, 100 - Math.max(0, filterClogPct - 18) * 0.62);
  return { filterClogPct, intakeTempC: Math.round(intakeTempC * 10) / 10, powerPct: Math.round(powerPct * 10) / 10, ashMinutes: engine.ashMinutes + (ashDensity > 0.15 ? dtMinutes : 0) };
}
export function ingestionWarning(engine) {
  if (engine.filterClogPct >= 75) return 'FILTER CHOKED — POWER FADING';
  if (engine.filterClogPct >= 50) return 'FILTER CLOGGING — WATCH TEMP';
  if (engine.intakeTempC >= 78) return 'INTAKE TEMP HIGH';
  return '';
}
export function cleanFilter(engine, effectiveness = 1) {
  return { ...engine, filterClogPct: Math.max(2, engine.filterClogPct * (1 - 0.92 * effectiveness)), intakeTempC: 30 };
}
