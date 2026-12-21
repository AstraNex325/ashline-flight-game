// damageModel: seven parts wear separately — ash erosion, hard arrivals and
// crosswind side-loads each find their own part. Repair costs credits.
export const aircraftParts = ['propeller', 'engine', 'wings', 'tail', 'landingGear', 'cargoPod', 'instruments'];
export function newDamageState() { return Object.fromEntries(aircraftParts.map((p) => [p, 100])); }
export function applyWear(damage, part, amount) {
  return { ...damage, [part]: Math.max(0, Math.min(100, damage[part] - amount)) };
}
export function ashErosionWear(damage, ashDensity, minutes, wearMulByPart = {}) {
  let d = damage;
  const base = ashDensity * minutes;
  d = applyWear(d, 'propeller', base * 0.9 * (wearMulByPart.propeller ?? 1));
  d = applyWear(d, 'wings', base * 0.45 * (wearMulByPart.wings ?? 1));
  d = applyWear(d, 'engine', base * 0.6);
  d = applyWear(d, 'instruments', base * 0.25);
  return d;
}
export function landingWear(damage, { sinkFpm, crosswindKt, roughStrip }, wearMulByPart = {}) {
  let d = damage;
  const hard = Math.max(0, (sinkFpm - 350) / 90);
  d = applyWear(d, 'landingGear', (hard * 2.2 + (1 - roughStrip) * 1.5) * (wearMulByPart.landingGear ?? 1));
  d = applyWear(d, 'tail', Math.max(0, crosswindKt - 9) * 0.5);
  d = applyWear(d, 'cargoPod', hard * 1.1);
  return d;
}
export function worstPart(damage) {
  return aircraftParts.map((p) => [p, damage[p]]).sort((a, b) => a[1] - b[1])[0];
}
export function repairCost(damage) {
  return Math.round(aircraftParts.reduce((sum, p) => sum + (100 - damage[p]) * 4.5, 0));
}
export function repairAll(damage, credits) {
  const cost = repairCost(damage);
  if (credits < cost) return { damage, credits, cost, repaired: false };
  return { damage: newDamageState(), credits: credits - cost, cost, repaired: true };
}
