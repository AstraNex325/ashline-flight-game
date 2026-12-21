// townAirQuality: each island town breathes an air-quality index. Ash fronts
// worsen it every sortie; delivered filters improve it. The season is won in
// the towns' lungs as much as on the strips.
export function aqiBand(aqi) {
  if (aqi <= 50) return 'GOOD';
  if (aqi <= 100) return 'MODERATE';
  if (aqi <= 150) return 'UNHEALTHY FOR SOME';
  if (aqi <= 200) return 'UNHEALTHY';
  return 'HAZARDOUS';
}
export function aqiColour(aqi) {
  if (aqi <= 50) return '#2e9e5b';
  if (aqi <= 100) return '#d9a514';
  if (aqi <= 150) return '#e07b24';
  return '#c63a2e';
}
export function advanceTownAirQuality(towns, fronts, densityOf) {
  return towns.map((t) => ({ ...t, aqi: Math.min(320, Math.round(t.aqi + densityOf(t, fronts) * 26 + 3)) }));
}
export function deliveryImprovesAir(town, filtersKgDelivered) {
  const improvement = Math.round(filtersKgDelivered / 9);
  return { town: { ...town, aqi: Math.max(24, town.aqi - improvement) }, improvement };
}
export function seasonAirScore(towns) {
  const served = towns.filter((t) => !t.home);
  return Math.round(served.reduce((s, t) => s + t.aqi, 0) / served.length);
}
