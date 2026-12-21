// landingGrade: every arrival is graded on touchdown point, sink rate,
// centreline, crosswind handling and speed — the debrief shows the maths.
export function gradeLanding({ touchdownM, sinkFpm, centrelineM, crosswindKt, speedKt, targetSpeedKt = 58 }) {
  const parts = {
    touchdown: Math.max(0, 30 - Math.abs(touchdownM - 120) / 14),
    sink: Math.max(0, 25 - Math.max(0, sinkFpm - 180) / 16),
    centreline: Math.max(0, 20 - Math.abs(centrelineM) * 1.6),
    crosswind: Math.max(0, 15 - Math.max(0, crosswindKt - 12) * 1.1),
    speed: Math.max(0, 10 - Math.abs(speedKt - targetSpeedKt) / 3),
  };
  const score = Math.round(Object.values(parts).reduce((a, b) => a + b, 0));
  const label = score >= 92 ? 'GREASED' : score >= 80 ? 'SMOOTH' : score >= 65 ? 'FIRM' : score >= 45 ? 'HEAVY' : 'ARRIVAL, BARELY';
  return { score, label, parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, Math.round(v * 10) / 10])) };
}
export function gradeDrop({ distanceM, altitudeFt, speedKt }) {
  const score = Math.max(0, Math.round(100 - distanceM / 3.2 - Math.max(0, altitudeFt - 600) / 22 - Math.max(0, speedKt - 95) / 2));
  return { score, label: score >= 90 ? 'ON THE MARKERS' : score >= 70 ? 'IN THE CLEARING' : score >= 45 ? 'SCATTERED' : 'LOST' };
}
