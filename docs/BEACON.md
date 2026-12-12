# Beacon Front · December 12, 2026

[Play](https://beacon-front.diz-vf09.workers.dev/) · [Complete fork](https://github.com/dizvf/OpenFrontIO) · [License](../LICENSE) · [Download source](https://github.com/dizvf/OpenFrontIO/archive/refs/heads/main.zip)

This independent fork of [OpenFrontIO](https://github.com/openfrontio/OpenFrontIO/tree/ad36432) modifies the upstream client, turn protocol, engine, player snapshots, assets and deployment. No official affiliation. © OpenFront and Contributors. © OpenFront LLC and contributors. © 2024 WarFront.io Team. © TERRON.io. Code under AGPL-3.0 with the additional terms in [LICENSE](../LICENSE). See [Terron notice](TERRON-NOTICE.md) and [Terron source](https://github.com/terron-io/game). OpenFront contributors' [resources](../resources) including maps are [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The renamed web manifest retains that license. New Beacon art in beacon/ is CC BY-SA 4.0. Proprietary branding, font and music are excluded. The earlier upstream history still carries the upstream asset restrictions.

## Play and balance

Use a desktop or mobile browser with accelerated WebGL2. Choose Solo for the original game settings and map picker. To play together, open Private room, create, share the eight-character code and have guests enter it and select Join. The host starts when everyone appears. Use a nickname you are comfortable sharing. Rooms are unlisted, with no authentication beyond possession of the code.

Spawn on land. Open Ultimate near the top of the map. The first activation fixes one choice per player for the round. The first charge is ready at turn 300 (30 seconds at normal speed). Each cast consumes one charge. The next arrives 600 turns later. There is no separate gold fee. Both effects are self-only.

* Central Bank instantly adds 10% of current gold up to 75,000. This replaces passive interest.
* Industrial Revolution (Fuel) triples worker wages for 200 ticks and halves recruitment. This replaces Terron's transport speed boost.

[Balance configuration](../packages/engine-api/src/Ultimates.ts) controls availability, timings, multipliers and cap. Times include the spawn phase. These are starting values without competitive playtesting. Version 3 player snapshots migrate earlier records with no choice. Use the matching client and server version and start fresh rooms after updates.

## Local setup and deployment

Linux or WSL with Git, Node 24.15+ (24.x), npm 12.1.0 and GNU split. Run in a clean checkout. The first asset build needs several GB of disk space.

```sh
git clone https://github.com/dizvf/OpenFrontIO.git
cd OpenFrontIO
npm install --global --ignore-scripts npm@12.1.0
npm ci --ignore-scripts
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/Beacon.test.ts
sh beacon-build.sh
npx --yes wrangler@4.173.1 dev -c wrangler.beacon.jsonc --local --port 8787
```

Open http://127.0.0.1:8787 and run `node scripts/beacon-smoke.mjs` in another terminal to check two sockets. Rebuild after changes. From a source archive without Git history, set up a Git checkout first or replace the git rev-parse expression in the build script with the archived commit ID.

For manual publication after building, run `npx --yes wrangler@4.173.1 login` then `npx --yes wrangler@4.173.1 deploy -c wrangler.beacon.jsonc`. Select the correct account if prompted. Check /health and the menu. The [configuration](../wrangler.beacon.jsonc) creates a Worker with ASSETS for static files and ROOMS for SQLite-backed Room Durable Objects via migration v1. No D1, KV, R2 or runtime secrets are needed. The largest map is split during build and streamed by the Worker.

[GitHub Actions](../.github/workflows/beacon.yml) builds and tests pushes to main. Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in [repository secrets](https://github.com/dizvf/OpenFrontIO/settings/secrets/actions). Use a [Cloudflare API token](https://dash.cloudflare.com/profile/api-tokens) with Workers Scripts Edit for the target account only. No custom domain or zone routes are used. Run Beacon Front manually from Actions or push to main. Missing credentials result in build-only mode. Never put tokens in source or share a Wrangler login session with CI.

## Hosting limits

Pages alone cannot run upstream's clustered Node lobby service. The Worker serves the original Vite client. In private matches one object owns membership, identity stamping, turn order, charge costs and cooldowns. It validates the intent schema and discards administrative commands. The deterministic simulation on each client checks life and applies effects. The room does not run a second world simulation or verify client hashes. Solo uses OpenFront's local server and is not tamper-proof. No external accounts, public matchmaking, purchases, online saves, replays service or ranked play are provided. Some upstream navigation may still reference these services.

Rooms support 2–6 players on Africa with 45 bots, FFA and a one-hour limit. No live late join or reconnect. A departing player is marked disconnected. Rooms run in memory and end on last departure, eviction, deployment or timeout. No persistent match recovery. Connected rooms consume Workers and Durable Object quotas.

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
