// ASHLINE data: the Vesskar archipelago, its island towns and strips, the nine
// relief sorties of the ash season, three bush planes, eighteen refits, twenty feats.
// Every number in the title is a count of a table in this file.
export const GAME_TITLE = 'ASHLINE: 9 sorties, 18 stages, 3 ash fronts, 18 refits, 20 feats — flying filters and mail to the Vesskar island towns ahead of the volcano ash';

// Ten island towns, each with its own grass or coral strip. x/y are season-map
// coordinates (0..100). aqi is the starting air-quality index; ash raises it.
export const islandTowns = [
  { id: 'port-vesskar', name: 'Port Vesskar', strip: 'Vesskar Main Strip', x: 18, y: 74, aqi: 42, pop: 4200, home: true },
  { id: 'tavola', name: 'Tavola', strip: 'Tavola Grass Strip', x: 34, y: 58, aqi: 88, pop: 1100 },
  { id: 'miren', name: 'Miren Cay', strip: 'Miren Coral Strip', x: 47, y: 70, aqi: 64, pop: 760 },
  { id: 'solmar', name: 'Solmar', strip: 'Solmar Beach Strip', x: 60, y: 52, aqi: 121, pop: 1900 },
  { id: 'kettra', name: 'Kettra', strip: 'Kettra Ridge Strip', x: 55, y: 34, aqi: 143, pop: 980 },
  { id: 'ulan', name: 'Ulan Bay', strip: 'Ulan Bay Strip', x: 72, y: 66, aqi: 97, pop: 1340 },
  { id: 'pessa', name: 'Pessa', strip: 'Pessa Palm Strip', x: 80, y: 44, aqi: 158, pop: 620 },
  { id: 'orvani', name: 'Orvani', strip: 'Orvani Lagoon Strip', x: 88, y: 72, aqi: 76, pop: 1510 },
  { id: 'halden', name: 'Halden Rock', strip: 'Halden Rock Strip', x: 38, y: 26, aqi: 176, pop: 430 },
  { id: 'vireo', name: 'Vireo', strip: 'Vireo Atoll Strip', x: 91, y: 24, aqi: 132, pop: 540 },
];
export const townById = (id) => islandTowns.find((t) => t.id === id);

// Three named ash fronts. Each has an origin vent, a heading it creeps along,
// and a radius; strips inside the radius close, strips near the edge are at risk.
export const ashFrontDefinitions = [
  { id: 'north-vent', name: 'North Vent Ash Front', origin: 'Mt Vesskar north vent', x: 40, y: 20, headingDeg: 120, speedPerSortie: 3.2, radius: 18 },
  { id: 'trade-wind', name: 'Trade-Wind Ash Sheet', origin: 'caldera rim, wind shift east', x: 66, y: 30, headingDeg: 162, speedPerSortie: 2.6, radius: 15 },
  { id: 'rim-front', name: 'Caldera Rim Ash Front', origin: 'Mt Vesskar south rim vent', x: 28, y: 40, headingDeg: 96, speedPerSortie: 2.1, radius: 13 },
];

// Nine sorties, each two stages: fly out and deliver (drop or land), then fly
// home and land at Port Vesskar. 9 x 2 = 18 stages. Cargo is air filters,
// bottled water and mail, in kilograms; the mix trades against fuel.
export const sortiePlan = [
  { n: 1, to: 'tavola', kind: 'land', filtersKg: 90, waterKg: 120, mailKg: 35, pay: 420, note: 'First filters for the Tavola clinic' },
  { n: 2, to: 'miren', kind: 'drop', filtersKg: 60, waterKg: 90, mailKg: 50, pay: 460, note: 'Mail sacks and water over Miren Cay' },
  { n: 3, to: 'solmar', kind: 'land', filtersKg: 140, waterKg: 160, mailKg: 30, pay: 560, note: 'Solmar school filters before the sheet arrives' },
  { n: 4, to: 'kettra', kind: 'land', filtersKg: 110, waterKg: 80, mailKg: 65, pay: 640, ashDecision: true, note: 'Kettra ridge under the north vent plume' },
  { n: 5, to: 'ulan', kind: 'drop', filtersKg: 80, waterKg: 200, mailKg: 40, pay: 620, note: 'Bottled water for Ulan Bay cisterns' },
  { n: 6, to: 'pessa', kind: 'land', filtersKg: 150, waterKg: 110, mailKg: 55, pay: 780, ashDecision: true, note: 'Pessa palms in the trade-wind ash sheet' },
  { n: 7, to: 'orvani', kind: 'drop', filtersKg: 70, waterKg: 130, mailKg: 90, pay: 700, note: 'Orvani lagoon mail and clinic filters' },
  { n: 8, to: 'halden', kind: 'land', filtersKg: 170, waterKg: 90, mailKg: 45, pay: 920, ashDecision: true, note: 'Halden Rock, closest strip to the vent' },
  { n: 9, to: 'vireo', kind: 'land', filtersKg: 130, waterKg: 150, mailKg: 70, pay: 980, ashDecision: true, note: 'Last run to Vireo Atoll ahead of the rim front' },
];
export const STAGE_COUNT = sortiePlan.length * 2;

// Three island bush planes with distinct trade-offs, chosen on the season map.
export const bushPlanes = [
  { id: 'kestrel', name: 'Kestrel K-6', role: 'light courier', cruiseKt: 118, maxCargoKg: 420, fuelLitres: 210, filterRating: 0.7, roughStrip: 0.8, price: 0 },
  { id: 'albatross', name: 'Albatross A-9', role: 'heavy hauler', cruiseKt: 104, maxCargoKg: 680, fuelLitres: 320, filterRating: 0.55, roughStrip: 0.65, price: 2400 },
  { id: 'petrel', name: 'Petrel P-4', role: 'ash runner', cruiseKt: 132, maxCargoKg: 350, fuelLitres: 240, filterRating: 1.15, roughStrip: 0.95, price: 3100 },
];

// Eighteen refits: ash filters and sealed intakes first, then the working
// aeroplane around them. Each modifies a named system.
export const refitDefinitions = [
  { id: 'ash-filter-1', name: 'Cyclone Ash Filter', system: 'engineIngestion', cost: 350, clogRateMul: 0.65, blurb: 'Spins coarse ash out before the paper element' },
  { id: 'ash-filter-2', name: 'Twin Paper Elements', system: 'engineIngestion', cost: 520, clogRateMul: 0.8, blurb: 'Second element shares the clog load' },
  { id: 'sealed-intake', name: 'Sealed Intake Box', system: 'engineIngestion', cost: 680, clogRateMul: 0.7, blurb: 'Gasketed airbox, ash only enters through the filter' },
  { id: 'intake-bypass', name: 'Pilot Intake Bypass', system: 'engineIngestion', cost: 450, powerFloor: 0.82, blurb: 'Trade dirty air for power when the filter chokes' },
  { id: 'oil-cooler', name: 'Oversize Oil Cooler', system: 'engineIngestion', cost: 390, tempMul: 0.8, blurb: 'Holds intake temperature down in the plume' },
  { id: 'prop-guard', name: 'Prop Leading-Edge Guard', system: 'damageModel', cost: 300, part: 'propeller', wearMul: 0.5, blurb: 'Nickel strip shrugs off ash erosion' },
  { id: 'tundra-tyres', name: 'Tundra Tyres', system: 'damageModel', cost: 420, part: 'landingGear', wearMul: 0.55, blurb: 'Big soft tyres for ash-covered coral strips' },
  { id: 'wing-tape', name: 'Ash Tape Kit', system: 'damageModel', cost: 180, part: 'wings', wearMul: 0.7, blurb: 'Sacrificial tape on every leading edge' },
  { id: 'cargo-rack', name: 'Belly Cargo Rack', system: 'cargoManifest', cost: 480, cargoBonusKg: 90, blurb: 'Filters ride outside, cabin stays clear' },
  { id: 'drop-chute', name: 'Mail Drop Chute', system: 'cargoManifest', cost: 260, dropAccuracy: 1.4, blurb: 'Sacks leave clean, no slipstream scatter' },
  { id: 'long-range-tank', name: 'Long-Range Tank', system: 'fuelPlan', cost: 610, fuelBonusLitres: 70, blurb: 'Divert around a plume without sweating the gauge' },
  { id: 'fuel-polisher', name: 'Fuel Polisher', system: 'fuelPlan', cost: 340, burnMul: 0.92, blurb: 'Clean fuel, leaner burn on long legs' },
  { id: 'aqi-sensor', name: 'Cabin AQI Sensor', system: 'townAirQuality', cost: 290, blurb: 'Reads the plume density ahead, priced decisions' },
  { id: 'radio-relay', name: 'Island Radio Relay', system: 'radioLog', cost: 310, blurb: 'Strip condition reports before you commit' },
  { id: 'crosswind-rudder', name: 'Tall Rudder', system: 'crosswindModel', cost: 440, crosswindMul: 0.7, blurb: 'Holds the centreline in gusty ash crosswinds' },
  { id: 'quick-filter', name: 'Quick-Swap Filter Tray', system: 'maintenanceTurnaround', cost: 380, turnaroundMul: 0.5, blurb: 'Filter change in minutes between sorties' },
  { id: 'recorder-plus', name: 'Recorder Plus', system: 'flightRecorder', cost: 240, blurb: 'Full trace: clog, temperature, crosswind, grade inputs' },
  { id: 'town-liaison', name: 'Town Liaison Kit', system: 'careerLog', cost: 200, payMul: 1.15, blurb: 'Mayors radio ahead; contracts pay a bonus' },
];

// Twenty feats across the season.
export const featDefinitions = [
  { id: 'first-delivery', name: 'First Filters Landed', test: (s) => s.deliveries >= 1 },
  { id: 'five-deliveries', name: 'Five Towns Supplied', test: (s) => s.deliveries >= 5 },
  { id: 'all-towns', name: 'Every Town Reached', test: (s) => s.townsServed >= 9 },
  { id: 'push-through', name: 'Pushed Through the Ash', test: (s) => s.pushThroughs >= 1 },
  { id: 'wise-divert', name: 'The Wise Divert', test: (s) => s.diverts >= 1 },
  { id: 'clean-engine', name: 'Clean Engine Home', test: (s) => s.bestClogHome <= 25 && s.deliveries >= 1 },
  { id: 'greased', name: 'Greased It On', test: (s) => s.bestGrade >= 92 },
  { id: 'three-greased', name: 'Three Greased Landings', test: (s) => s.greasedLandings >= 3 },
  { id: 'mail-run', name: 'Mail Always Gets Through', test: (s) => s.mailKgDelivered >= 300 },
  { id: 'water-run', name: 'Water for the Cisterns', test: (s) => s.waterKgDelivered >= 800 },
  { id: 'filter-run', name: 'A Tonne of Filters', test: (s) => s.filtersKgDelivered >= 900 },
  { id: 'aqi-hero', name: 'Air Made Breathable', test: (s) => s.aqiImproved >= 120 },
  { id: 'fuel-miser', name: 'Landed on Fumes, Smiling', test: (s) => s.lowestFuelHome <= 18 && s.deliveries >= 1 },
  { id: 'crosswind', name: 'Crosswind Artist', test: (s) => s.crosswindLandings >= 2 },
  { id: 'no-damage', name: 'Not a Scratch', test: (s) => s.undamagedSorties >= 3 },
  { id: 'refit-3', name: 'Workshop Regular', test: (s) => s.refitsOwned >= 3 },
  { id: 'refit-8', name: 'Ash-Proofed', test: (s) => s.refitsOwned >= 8 },
  { id: 'rich', name: 'Season in the Black', test: (s) => s.creditsEarned >= 4000 },
  { id: 'season-done', name: 'Nine Sorties Flown', test: (s) => s.deliveries >= 9 },
  { id: 'ashline', name: 'The Ashline Pilot', test: (s) => s.deliveries >= 9 && s.bestGrade >= 85 },
];
