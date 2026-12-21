# ASHLINE: 9 sorties, 18 stages, 3 ash fronts, 18 refits, 20 feats — flying filters and mail to the Vesskar island towns ahead of the volcano ash

[![make.fun](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/AstraNex325/ashline-flight-game/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/AstraNex325/ashline-flight-game/reward.svg)](https://make.fun)

An entry for the [make.fun](https://make.fun) best flight game competition.

Mt Vesskar is erupting over the Vesskar archipelago. Three named ash fronts — the North Vent
Ash Front, the Trade-Wind Ash Sheet and the Caldera Rim Ash Front — creep across the season
map, closing island strips and worsening each town's air-quality index. You fly island bush
planes (Kestrel K-6, Albatross A-9, Petrel P-4) on nine relief sorties, two stages each:
carry air filters, bottled water and mail out to a town, deliver by landing or cargo drop,
then fly home to Port Vesskar.

When the destination strip sits under the plume, the game prices the choice before you
commit: **push through the ash** (full cargo and pay, but filter clog, intake temperature and
part-damage risk) or **divert around the plume** to a clear strip (extra fuel and time,
partial credit, and the town's air worsens while it waits).

Interlocking systems, each its own source file: `ashFront` (front advance, strip closure,
divert pricing), `engineIngestion` (filter clog, intake temperature, power loss),
`damageModel` (7 parts), `fuelPlan` (divert reserve), `cargoManifest` (weight against fuel
and takeoff), `townAirQuality`, `refitCatalog` (18 refits: cyclone ash filters, sealed
intakes, tundra tyres…), `landingGrade`, `flightRecorder`, `careerLog` (season log, 20
feats), `crosswindModel`, `radioLog`, `maintenanceTurnaround` (filter cleaning between
sorties).

## Play

Static files, no build step, no network: serve `game/` with any static server, or from this
repository root run `node serve.ts` and open http://localhost:8080.

Controls: Enter takes off · arrow keys / A,D or mouse steer · W/S throttle · Space drops
cargo · 1/2 chooses at the ash decision · 1–3 picks the bush plane on the season map ·
1–6 buys refits at the debrief · R repairs · P pauses. Career persists in localStorage.

## Hand in

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with the vendored make.fun library.

MIT licensed; original idea, art, sounds and names.
