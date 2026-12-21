// flightRecorder: a trace of altitude, speed, filter clog, intake temperature
// and crosswind for the whole sortie, drawn on the debrief sheet.
export function newFlightRecorder() { return { samples: [] }; }
export function recorderSample(recorder, tSec, { altFt, speedKt, clogPct, tempC, crosswindKt }) {
  recorder.samples.push({ tSec, altFt: Math.round(altFt), speedKt: Math.round(speedKt), clogPct: Math.round(clogPct), tempC: Math.round(tempC), crosswindKt: Math.round(crosswindKt * 10) / 10 });
  if (recorder.samples.length > 900) recorder.samples.shift();
  return recorder;
}
export function recorderSummary(recorder) {
  const s = recorder.samples;
  if (!s.length) return { samples: 0, maxAltFt: 0, maxClogPct: 0, maxTempC: 0, maxCrosswindKt: 0 };
  return {
    samples: s.length,
    maxAltFt: Math.max(...s.map((x) => x.altFt)),
    maxClogPct: Math.max(...s.map((x) => x.clogPct)),
    maxTempC: Math.max(...s.map((x) => x.tempC)),
    maxCrosswindKt: Math.max(...s.map((x) => x.crosswindKt)),
  };
}
export function recorderTracePoints(recorder, key, width, height, maxValue) {
  const s = recorder.samples;
  if (s.length < 2) return [];
  return s.map((x, i) => [(i / (s.length - 1)) * width, height - Math.min(1, x[key] / maxValue) * height]);
}
