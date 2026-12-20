# skerrylight

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/__OWNER__/skerrylight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/__OWNER__/skerrylight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**SKERRYLIGHT** is a browser flight game about lighthouse relief flying. You fly PETREL 4, the Skerry
Lights Service amphibian, over the Harrow Skerries as the Morran gale closes in. Fishing boats have
to get home through reef channels, and some of the lighthouses on the rocks have gone dark.

**Hold the beam on the boats, or break off and relight the rock.** You can keep circling low with the
belly lamp locked on a boat so it can see the fairway. Or you can land on the sea in a dark light's
lee, taxi to the keeper's mark and relight it, which lights the channel for every boat on those legs.
Either way you still have to get back to Caird Strip before the gale front reaches it, without running
out of fuel.

![cover](screenshots/1-cover.jpg)

## What is in it

- **6 sorties**, one file each, in `game/src/sorties/`: KNAP FIRST LIGHT (training), SORROW SOUND (the
  escort), VARRA BLACKOUT (night), ELDERWICK NARROWS (reefs), THE LONG REACH (fuel) and THE MORRAN'S EYE
  (last stand). Between them they have 4 lighthouses, 14 boats, 25 channel marks and 31 goals.
- **Flight model**: thrust against parasite and induced drag, a stall speed that rises with fuel weight,
  coordinated turns, wind drift and damaged engines pulling the nose round.
- **Low and bright, or high and safe**: the belly lamp lights a boat best from a tight, low orbit. Below 420 ft
  under the Morran, though, spray off the wave tops salts the engines (worst on the windward side), cutting thrust
  and yawing the nose round. Each channel mark a boat takes in the light scores 60 × your discipline multiplier.
- **Water and runway landings**, graded GREASER, FIRM or HARD. A crash or a lost boat gets a
  CAUSE → EFFECT → FIX debrief.
- **PUSH OR DIVERT card**: the time each boat spends dark, how far it sets toward the reef and the fuel
  you would land with, all computed by the game's own planner.
- **HUD**: speed and altitude tapes, heading tape, six round gauges, the gale banner with an ETA,
  a sound chart, damage panel, radio crew and goals.

## Controls

W/S pitch · A/D roll · Q/E rudder · SHIFT/CTRL throttle · click for mouse yoke · L lamp ·
1/2 push or divert · G gear · F flaps · B water brake · C chase or cockpit camera · ESC pause

## Run it

```sh
node serve.ts            # then open http://localhost:8080 in desktop Chrome
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the make.fun hand-in
```

Node 22.18 or later. The game is plain static files with no build step and no network requests.
three.js r187 is vendored in `game/vendor/`.

## Layout

`game/src/` is split into one folder per job: `flight/`, `aircraft/`, `beam/` (the keeper's lamp),
`lights/`, `fleet/`, `sea/`, `storm/`, `world/`, `landing/`, `systems/` (fuel, damage, push-or-divert,
referee, debrief), `hud/`, `screens/`, `sorties/` and `app/`. Screenshots come from the game's own code
via `node tools/shoot.mjs`, which uses `?shot=` staging in `app/shotDirector.js`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
