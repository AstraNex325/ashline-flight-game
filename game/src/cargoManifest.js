// cargoManifest: filters, bottled water and mail are weighed against fuel and
// takeoff performance. Overweight means a longer, hotter takeoff roll.
export function manifestTotals(sortie) {
  const filtersKg = sortie.filtersKg, waterKg = sortie.waterKg, mailKg = sortie.mailKg;
  return { filtersKg, waterKg, mailKg, totalKg: filtersKg + waterKg + mailKg };
}
export function loadCheck({ plane, cargoKg, fuelWeightKg, cargoBonusKg = 0 }) {
  const capacityKg = plane.maxCargoKg + cargoBonusKg;
  const grossKg = 780 + cargoKg + fuelWeightKg;
  const overweightKg = Math.max(0, cargoKg - capacityKg);
  return {
    capacityKg, cargoKg, grossKg, overweightKg,
    takeoffRollM: Math.round(240 + grossKg * 0.32 + overweightKg * 1.6),
    climbFpm: Math.round(820 - grossKg * 0.34 - overweightKg * 1.2),
    legal: overweightKg === 0,
  };
}
export function dropAccuracyGrade(distanceM, dropAccuracy = 1) {
  const effective = distanceM / dropAccuracy;
  if (effective <= 40) return { label: 'ON THE MARKERS', fraction: 1 };
  if (effective <= 110) return { label: 'IN THE CLEARING', fraction: 0.85 };
  if (effective <= 220) return { label: 'SCATTERED IN THE PALMS', fraction: 0.55 };
  return { label: 'LOST TO THE LAGOON', fraction: 0.2 };
}
