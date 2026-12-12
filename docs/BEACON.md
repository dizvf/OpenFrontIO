# Ability inventory and compatibility

Inspected the [TERRON.io snapshot](https://github.com/terron-io/game/tree/8e1329633bc9d6cdeb9235e7070a8f6c43e5056f) on December 12, 2026. This catalog describes its published source. Live deployment settings, progression services and event overrides may differ.

## Beacon Front compatibility plan

Modify the OpenFrontIO ad36432 Vite client and deterministic engine in place. Keep the existing solo simulation. Use a WebSocket Durable Object per private room for ordered inputs. Both servers can count turns but only the simulation knows gold. Spend a shared timed charge instead of gold. First activation commits the choice for this match. Self-only effects need no tile IDs. Implement bank interest and an industry income boost with reduced recruitment. Omit other abilities and account gates because of dependencies on Terron buildings, units, progression and diplomacy. No Terron code or media is imported. The table below is reference research only. Its adaptation column describes possible designs.
## TERRON.io registry

Reference files under `src/core` are `game/Game.ts` (ULTIMATE_REGISTRY), `game/PlayerImpl.ts` (selection, cast availability and caps), `configuration/Config.ts` (unitInfo and cost wrappers), `configuration/TerronTuning.ts` (constants) and `execution/*Execution.ts`. Also see `src/client/UltUnlocks.ts`, `UltTree.ts` and `src/server/GameServer.ts`.

The first successful use fixes one choice. A completed live headquarters generally supplies the passive. The owner's chosen HQ also gates casts. Captures, borrowing via Lend-Lease and stolen charges can modify availability. Standard HQ price is 5 million gold with 10 seconds of construction unless specified. Amounts below are base cast costs in gold in addition to the HQ. M means million and k means thousand. Match modifiers, quantity, captured units and discounts can change final costs. Durations, build times and passive intervals are distinct from cooldowns. A dash means no separate fixed recast timer identified in the registry or tuning, and does not imply unrestricted use.

An open entry has no account lock. Other rows name the achievement key without its common `_key` suffix and the tree parent in parentheses. Locked entries list 500 points or the linked achievement. Locked parents must be owned first. The external platform controls grants. Hidden selections also require a reveal gesture. Hosts can disable entries. Archived Peaceful Sky and the merged Ministry of Truth are outside the 33 live registry entries.

| HQ | Account gate | Effect, dependency and additional cost | Cooldown or cadence | Decision |
|---|---|---|---|---|
| Nuclear Factory | Open | MIRV via silo, 20M plus 15M per prior launch | Silo limits | Omit strategic launch system |
| Fortifications | Open | Defense posts auto-claim nearby tiles, up to three HQ levels at 5M each | 1s pulses | Adapt to selected post |
| Central Bank | Open | 10% interest capped at 2M | Every 20s | Adapt to paid window |
| Air Command | Open | Airborne assault cost benefit, airports | — | Omit aviation |
| Tank Factory | Open | Reduces attacking losses and bypasses post bonus | Passive | Omit persistent combat bypass |
| Media | Open | Betrayal effects and Split, 5M base, territory partition | — | Omit diplomacy and partition rules |
| Religion | Open | Temple border spread and tithe, multiple temples | 10s border cycle | Overlaps Fortifications |
| Mining | Open | Reduces troops landing from sea | Passive | Omit naval operations |
| Revanchism | Open | Former territory advantage and History Textbooks, 5M | — | Requires territory history |
| Our Sky | Open | Air defense bonuses and Satellite Strike, 1M, blackout | 60s assembly, 60s blackout | Omit vision subsystem |
| Rivers Back | Open | Water conversion, 500k | — | Requires changing terrain |
| Terraforming | terraforming (Rivers Back) | Flood, land and blast conversion, 1M each | — | Requires changing terrain |
| Submarine Base | Open | Changes ship behavior and concealment | Passive | Omit naval operations |
| Oil Rig | Open | Ocean trade and repair, 5M base per rig | Passive | Omit sea routes |
| Closed Country | closed_country (Our Sky) | Conceals information about the nation | Passive | Needs filtered network views |
| Piracy | pirate (Submarine Base) | Port substitute, ships 100k and Blockade 5M | 5s ship purchase, 180s blockade duration | Omit sea routes |
| Pride | pride (Revanchism) | HQ 1M, comeback bonus and Respite 1M plus troop share | Variable peace duration by troop share | Adapt to fixed local truce |
| Olympics | olympics (Pride) | HQ 10M, Truce 10M for 60s worldwide | 180s | Avoid stopping the whole room |
| Fanaticism | terror (Revanchism) | Gold and combat tradeoff, Terror 5M | 100s effect | Omit persistent country debuffs |
| Victory Banner | banner (Tank Factory) | Capital and attack bonuses | Passive | No capital mode |
| Peace Palace | peace (Media) | Forced Pact with neighbor, 15M | 300s after expiry for same target | No alliances in this mode |
| Greens | clean_hands (Central Bank) | Population and cleanup effects, Catastrophe 5M | 180s per target | No fallout |
| Nuclear Plant | atomic (Nuclear Factory) | Discount and Recultivation, 500k | — | No fallout |
| Fuel | factory (root) | Faster transport, Industrial Revolution 5M, 3× speed and half growth | 120s effect | Adapt to factory wages |
| Rail Gun | trains (Fuel) | Rail-dependent action, 100k | 30s reduced by factories to 10s minimum | No manually directed rail units |
| Spaceport | oil_baron (Oil Rig) | Periodic tax, up to five, sea placement doubles price | 60s cycle | Omit global taxation |
| Train Depot | doom_train (Rail Gun) | Factory substitute, Doom Train 500k | — | No manually directed rail units |
| Espionage | Open | Spy 5M borrows cast charges from another HQ | Charge dependent | No stolen abilities |
| Lend-Lease | Open | Discounted random abilities, six installment payments | 10s installment interval | No borrowed abilities |
| Drone Swarm | Open | Swarm Strike 500k per drone, up to ten via airports | 7s assembly | Omit aviation |
| Jet Drones | Open | Jet Drone 2M and drone price cap | Airport limits | Omit aviation |
| Walking City | walking_city (root), hidden | City Transfer costs zero gold and uses troop share | Movement steps every 0.5s | No moving structures |
| Secret Treasure | Open, hidden | 5M HQ awards 10M once | 50s build | No secret unlocks |
