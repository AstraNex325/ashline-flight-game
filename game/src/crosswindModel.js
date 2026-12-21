// crosswindModel: trade winds bend around Mt Vesskar; ash fronts add gust.
// The component across the strip is what the pilot must crab against.
export function windAt({ sortieIndex, ashDensity, seed = 1 }) {
  const baseKt = 8 + ((sortieIndex * 37 + seed * 13) % 11);
  const gustKt = Math.round(ashDensity * 14);
  const directionDeg = (70 + sortieIndex * 23 + Math.round(ashDensity * 40)) % 360;
  return { baseKt, gustKt, totalKt: baseKt + gustKt, directionDeg };
}
export function crosswindComponent(wind, stripHeadingDeg, crosswindMul = 1) {
  const angle = ((wind.directionDeg - stripHeadingDeg) * Math.PI) / 180;
  return Math.round(Math.abs(Math.sin(angle)) * wind.totalKt * crosswindMul * 10) / 10;
}
export function crabAngleDeg(crosswindKt, speedKt) {
  return Math.round((Math.asin(Math.min(0.6, crosswindKt / Math.max(40, speedKt))) * 180) / Math.PI * 10) / 10;
}
