// radioLog: island strip-keepers radio conditions ahead — ash on the strip,
// wind, and whether the clinic filters are urgent. Lines queue on the HUD.
export function radioLinesForSortie({ town, status, aqi, windKt }) {
  const lines = [
    `${town.name} strip-keeper: strip ${status.toLowerCase()}, wind ${windKt} kt across the palms.`,
    `${town.name} clinic: air index ${aqi} here, filters ${aqi > 130 ? 'urgent, please' : 'welcome when you land'}.`,
  ];
  if (status === 'CLOSED') lines.push(`${town.name}: ash is settling on the strip, we are sweeping between falls.`);
  if (status === 'AT RISK') lines.push(`${town.name}: plume edge is over the ridge, decision is yours, pilot.`);
  return lines;
}
export function pushRadioLine(log, line) { return [...log.slice(-5), line]; }
