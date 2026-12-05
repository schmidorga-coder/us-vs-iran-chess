# Roadmap to 10.0 "World Order"

_Historical planning document from the 5.x–10.0 development run. The game is now at 10.40; see the in-game Updates screen (`src/changelog.js`) for what actually shipped._

Every release must be a playable slice that can be tested on its own. Each one ships with:
- a release made with `tools/release.sh`;
- a detailed entry in `src/changelog.js`;
- its own `test-gameNN.mjs`;
- German strings for every new text;
- license-safe assets and voices only.

Standing rules: Online systems are built but stay offline-local until the user picks a host. Nothing is deployed.

| Ver | Title | Slice (playable) | Test proves |
|---|---|---|---|
| 5.1 | Theatre Map | Strategy world map layer: 24 regions, owner, resources (oil, steel, funds), turn end | map state save/load, income per turn |
| 5.2 | Bases & Armies | Build bases, raise armies, move them between adjacent regions; attack starts a chess battle | move legality, battle launch, result applied to map |
| 5.3 | Order of Battle | Units built on the map change the starting chess pieces (extra knight, promoted pawn line, etc.) | army -> FEN mapping |
| 5.4 | Tech Tree | 18 techs across 3 branches unlock units and map bonuses | research costs, unlock gates |
| 6.0 | New Classes | Drone, artillery, engineer, special forces, naval pieces with voxel models and rules | per-class move generation in variant engine |
| 6.1 | Terrain & Weather | Hills, rivers, forest, mud; rain/snow/sandstorm alter moves | terrain move rules, weather turns |
| 6.2 | Fog of War | Fog variant with vision per piece class, AI that respects fog | hidden squares, no info leak |
| 6.3 | Twenty Boards | 20 new battlefields (voxel themes) | each board loads, no errors |
| 6.4 | Commander Paths | Skill trees (3 paths x 8 nodes), 1 active ability per match | XP spend, ability once per game |
| 7.0 | Headquarters | Walk-around voxel HQ hub with trophies, cosmetics wardrobe | HQ scene loads, cosmetic applies |
| 7.1 | Nations' Stories I | US, Iran, Russia, China campaigns with branching chapters | branch flags, 2+ endings each |
| 7.2 | Nations' Stories II | Remaining 8 nations' campaigns | branch flags, endings |
| 7.3 | Ranked & Clans (local) | Elo ladder, seasons, clans and tournament brackets, local and hot-seat only, with a host-ready interface | Elo maths, bracket advance |
| 7.4 | Four Fronts | 4-player matches (free-for-all and 2v2) on a cross board | 4-player turn order, elimination |
| 8.0 | Editor Suite | Map, rules and campaign editor; `.usirmod` JSON file format; mod loader | round-trip export and import, validation |
| 8.1 | Director's Cut | Reactive soundtrack layers, slow-motion capture cam, replay clip export, photo mode 2 | music state machine, clip export |
| 8.2 | Twelve Nations | 12 playable nations with flags, voices and AI styles | each nation is selectable in every mode |
| 8.3 | Diplomacy | Alliances, trade, sanctions, UN vote on the world map | treaty effects, vote outcomes |
| 9.0 | Linked Theatres | Land, sea, air, space and cyber boards that are linked: a result on one board gives buffs or debuffs on the others | cross-board effects |
| 9.1 | Living World | News network ticker and broadcasts, AI nation personalities with memory, world events | event triggers, memory persistence |
| 10.0 | World Order | Era-spanning grand campaign (1945 to 2050) tying every system together | full campaign starts, saves, reaches era 2 |
