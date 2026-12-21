// refitCatalog: eighteen refits bought with contract pay between sorties.
// Ash filters and sealed intakes keep the engine breathing; the rest make the
// aeroplane a better island workhorse. Effects feed the named systems.
import { refitDefinitions } from './data.js';
export function refitCatalog() { return refitDefinitions; }
export function buyRefit(ownedIds, credits, refitId) {
  const refit = refitDefinitions.find((r) => r.id === refitId);
  if (!refit || ownedIds.includes(refitId)) return { ownedIds, credits, bought: false };
  if (credits < refit.cost) return { ownedIds, credits, bought: false };
  return { ownedIds: [...ownedIds, refitId], credits: credits - refit.cost, bought: true };
}
export function refitEffects(ownedIds) {
  const owned = refitDefinitions.filter((r) => ownedIds.includes(r.id));
  const mul = (key, fallback) => owned.reduce((acc, r) => acc * (r[key] ?? 1), fallback);
  const sum = (key) => owned.reduce((acc, r) => acc + (r[key] ?? 0), 0);
  return {
    clogRateMul: mul('clogRateMul', 1), tempMul: mul('tempMul', 1),
    powerFloor: Math.max(0.55, ...owned.map((r) => r.powerFloor ?? 0)),
    cargoBonusKg: sum('cargoBonusKg'), fuelBonusLitres: sum('fuelBonusLitres'),
    burnMul: mul('burnMul', 1), dropAccuracy: mul('dropAccuracy', 1),
    crosswindMul: mul('crosswindMul', 1), turnaroundMul: mul('turnaroundMul', 1),
    payMul: mul('payMul', 1),
    wearMulByPart: Object.fromEntries(owned.filter((r) => r.part).map((r) => [r.part, r.wearMul])),
  };
}
export function affordableRefits(ownedIds, credits) {
  return refitDefinitions.filter((r) => !ownedIds.includes(r.id) && r.cost <= credits);
}
