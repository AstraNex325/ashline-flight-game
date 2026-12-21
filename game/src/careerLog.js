// careerLog: the season log — every sortie written up, feats checked, towns
// served counted. Shown on the season map and the debrief sheet.
import { featDefinitions } from './data.js';
export function newCareerStats() {
  return { deliveries: 0, townsServed: 0, pushThroughs: 0, diverts: 0, bestClogHome: 100, bestGrade: 0, greasedLandings: 0, mailKgDelivered: 0, waterKgDelivered: 0, filtersKgDelivered: 0, aqiImproved: 0, lowestFuelHome: 999, crosswindLandings: 0, undamagedSorties: 0, refitsOwned: 0, creditsEarned: 0 };
}
export function careerLogEntry(sortie, outcome) {
  return `Sortie ${sortie.n} → ${outcome.townName}: ${outcome.decision} · ${outcome.cargoKg} kg · grade ${outcome.gradeScore} · +${outcome.pay} cr`;
}
export function checkFeats(stats, alreadyEarned = []) {
  const earned = featDefinitions.filter((f) => f.test(stats)).map((f) => f.id);
  return { earned, newlyEarned: earned.filter((id) => !alreadyEarned.includes(id)) };
}
export function featName(id) { return featDefinitions.find((f) => f.id === id)?.name ?? id; }
