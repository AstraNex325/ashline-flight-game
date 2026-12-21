// maintenanceTurnaround: between sorties the filter is cleaned or swapped,
// ash is washed off leading edges, and the clock costs daylight.
import { cleanFilter } from './engineIngestion.js';
import { repairCost } from './damageModel.js';
export function turnaroundPlan({ engine, damage, turnaroundMul = 1 }) {
  const filterMinutes = Math.round((6 + engine.filterClogPct * 0.22) * turnaroundMul);
  const washMinutes = 8;
  return { filterMinutes, washMinutes, totalMinutes: filterMinutes + washMinutes, repairQuoteCr: repairCost(damage) };
}
export function performTurnaround(engine, plan) {
  return { engine: cleanFilter(engine, 1), minutesUsed: plan.totalMinutes, note: `Filter cleaned, ash washed off — ${plan.totalMinutes} min turnaround` };
}
