# Planetary Dominion — Master Prompt Acceptance Matrix

**Audit baseline:** Stage 63 main merge commit `4cf4be2fcd24cfc6f7b5dd592785a9968fce0de1`.

**Meaning of status:** “Implemented / automated-tested” means the feature exists in the project and its available regression/contract tests pass. It does not mean a human has visually played every scenario on a physical device.

## Requirement-by-requirement status

| # | Master-prompt requirement | Status | Evidence / remaining verification |
|---:|---|---|---|
| 1 | Account creation/login, password reveal, confirmation, unique usernames, hashing, sessions, existing accounts | **Implemented / automated-tested** | Auth UI includes reveal/hide and confirmation; backend contract tests cover hashing/session/security. A live user-account round trip against production PostgreSQL was not performed in this audit. |
| 2 | Solar-system, planet, and first-person camera transitions; Pioneer travel required | **Implemented / automated-tested** | Stages 49 and 54 test travel/arrival/docking and direct zoom entry. |
| 3 | First-person walking, running, jumping, collision, finite spherical surface, physical return, saved position | **Implemented / automated-tested** | Stages 42–45 test return restrictions, movement, spherical traversal, chunk/world persistence, and wildlife state. |
| 4 | Waystones discovered physically, saved, map-visible, optional later starting point | **Implemented / automated-tested** | Discovery/return tests plus Stage 54 preference; only discovered waystones are selectable and saved position wins on return. |
| 5 | Procedural biomes, spherical chunks, mountains/valleys, water, rivers/lakes, frozen and dry channels | **Implemented / automated-tested; visual review outstanding** | Stages 44 and 56; deterministic spherical hydrology tests. Actual visual appearance still needs browser/iPad review. |
| 6 | External POIs with searchable containers and one-time rewards; no interior-building requirement | **Implemented / automated-tested** | Stage 47 POI/discovery/reward regression suite. |
| 7 | Animal-only scanner; scan is not research completion | **Implemented / automated-tested** | Stage 48 biological research tests verify living-animal targeting and exact-individual scan gating. |
| 8 | Distinct wildlife species, behaviors, food chain, populations, reproduction, juvenile lifecycle | **Implemented / automated-tested; visual review outstanding** | Stage 45 ecosystem tests and Stage 53 reproduction/maturation tests. Individual animation quality needs human visual review. |
| 9 | Biological sample collection, species gallery/records, one-time Research Point rewards | **Implemented / automated-tested** | Stage 48 checks scan/sample eligibility, persistent records, and duplicate reward prevention. |
| 10 | Animal-only biological research missions | **Implemented / automated-tested** | Stage 48 mission/catalog tests; no rescue or unrelated mission type was added. |
| 11 | Rover, buggy, armored vehicle, hover vehicle; handling, suspension, collision, lights, damage, storage, persistence | **Implemented / automated-tested; hardware review outstanding** | Stages 39 and 46; Garage and vehicle physics/persistence suites. Physical controller/vehicle feel was not tested on device. |
| 12 | Planetary minimap/full map, fog of war, discovered locations, valid physical return points | **Implemented / automated-tested** | Stages 40–42; deployment-map and return-restriction suites. |
| 13 | Equipment menu pauses Solo Play Against AI only; multiplayer simulation never pauses | **Implemented / automated-tested** | equipmentSimulationPaused() explicitly requires solo mode and no multiplayer role. |
| 14 | Exploration equipment upgrades with real effects and persistence | **Implemented / automated-tested** | Existing movement/scanner/suit/vehicle upgrades plus Stage 57 integrated research effects and Field Salvage upgrade. |
| 15 | Personal weapons separate from ship weapons; visible traveling projectiles, collision, damage, heat/cooling | **Implemented / automated integration checks; visual review outstanding** | Personal armory has projectile travel/impact and per-weapon heat/cooling code. Actual firing/impact visuals need browser play testing. |
| 16 | Exploration progression, discoveries, research points, landmarks, waystones, map completion | **Implemented / automated-tested** | Stages 40–48 and 53–57 cover exploration, discoveries, biological rewards, waystones, and persistent upgrades. |
| 17 | Branching research for engines, ship weapons, buildings, production, defense, civilization, armory, vehicles, exploration, biology | **Implemented / automated-tested** | Existing research catalog plus Stage 57 vehicle/exploration/biology branches with prerequisites, levels, specialization, existing currency, and gameplay effects. |
| 18 | Deposit-bound mining, construction costs/requirements, production, buildings and upgrades | **Implemented / automated-tested** | Existing deposit eligibility and mine-placement flow; existing economy/production code and earlier integration coverage. |
| 19 | AI civilizations, identities, economies, research, expansion, diplomacy, trade and rivalries | **Implemented / automated-tested** | Stage 50 AI civilization tests. |
| 20 | Solo-only space/planetary warfare, fleets, invasions, defenses, AI-vs-AI; no AI warfare in multiplayer | **Implemented / automated-tested** | Stage 50 tests explicitly cover solo-only mode and multiplayer isolation. |
| 21 | Planet environments, gravity, atmosphere/survival, day/night, lighting, weather | **Implemented / automated-tested; visual review outstanding** | Existing per-planet gravity/atmosphere/weather and suit exposure; Stage 52 day/night; Stage 58 weather gameplay effects. |
| 22 | Touch, keyboard/mouse, and Xbox controller gameplay controls | **Implemented / automated-tested; physical Xbox test outstanding** | Existing input/gamepad polling and movement/control regression suites. Hardware and non-standard controller mappings were not tested. |
| 23 | Dedicated Touchscreen, Xbox, and Computer controls pages with visual Xbox layout | **Implemented** | controlsPanel() exposes all three pages and an illustrative Xbox controller layout. |
| 24 | Account/save compatibility, autosave, cloud/local saves, friends, parties, reconnect and multiplayer reliability | **Implemented / automated contract-tested; live integration outstanding** | Stage 51 backend contracts, Stage 60 signaling reconnection, and Stage 61 WebRTC session recovery tests cover API boundaries, party re-watch, signaling retries, replacement peer offers, guest identity/session preservation, and stale-session rejection. Stage 61 PR run #288 and main run #289 both passed all 29 CI steps; Render deployment `dep-dc8ng02vcj2c739ac9gg` is Live. Stage 62 validation run #300 and main run #301 both passed all 30 CI steps; Render deployment `dep-dc8ni8cs728c738eqptg` is Live. Stage 62 verifies multi-tab-aware online/offline presence and disables invitations to offline party members. Stage 63 PR run #313 and main run #314 both passed all 31 CI steps; Render deployment `dep-dc8nkn8m7kps73fvo1pg` is Live. Stage 63 adds deterministic best-effort host succession using the latest replicated guest snapshot. Stage 62 adds multi-tab-aware live party online/offline presence and prevents selecting offline invitees. Stage 63 adds deterministic best-effort host succession using the latest guest snapshot; it cannot recover unsynchronized host changes or guarantee migration in all failure conditions. Real two-device recovery testing remains outstanding. Automatic host migration is not implemented: if the host application/browser shuts down, guests need a new active host. No live PostgreSQL multi-account/party/reconnect session was run. |
| 25 | iPad Safari performance and responsive UI | **Implemented / static and automated checks; physical device test outstanding** | Touch-aware terrain/chunk/particle budgets and responsive controls exist. No physical iPad Safari performance session was performed. |
| 26 | Full integration and bug/acceptance testing | **Automated suite passed** | Stage 58 merge CI run #236 (47003459377) passed all 26 validation steps. This is not a substitute for human browser/device testing. |
| 27 | Full updated HTML, Copy All HTML Code, downloadable HTML, ZIP, handoff and deployment report | **Implemented / delivered** | Stage 55 adds secure copy/download from startup menu; project ZIP and this handoff/acceptance matrix are maintained in GitHub. |
| 28 | Final checklist classifying completed, partial, untested, and external blockers | **Delivered in this document** | See the external verification list below. |

## External verification still required

These are **not claimed as completed**:

1. Human visual play-through in a desktop browser, including the new day/night, hydrology, weather, wildlife reproduction, and weapon projectile effects.
2. Physical iPad Safari test: touch input, safe areas, orientation, long sessions, chunk streaming, memory, and frame rate.
3. Physical Xbox controller test: standard-mapped controller, focus navigation, button prompts, driving, combat, map, and menus.
4. Live production PostgreSQL test: create/login accounts, existing-account login, cloud save round trip, friends, party join/leave, disconnect/reconnect, and multiplayer session recovery.
5. Two-device multiplayer play test to confirm the shared simulation continues while an equipment panel is open.
6. Exercise signaling reconnect under real network interruption and verify party presence/guest re-invitation. Stages 60–61 restore the signaling channel and request a replacement peer connection from the still-active host. They do not provide authoritative host migration if the host application or browser has shut down.

## Stage and source-of-truth notes

- Stages **34–63** are recorded complete in the current handoff, including Stage 60 party-signaling reconnection, Stage 61 replacement WebRTC peer recovery, Stage 62 live party presence, and Stage 63 best-effort host succession.
- Stages **1–33** are not individually documented in the current handoff. Do not infer their stage-by-stage status; inspect the source and original records if those historical stage numbers matter.
- A feature listed as implemented above is not a claim of physical-device visual verification.
- Stage 60 restores the authenticated signaling WebSocket after transient interruption. Stage 61 requests a replacement peer connection from the still-active host after a guest's WebRTC data channel closes. Stage 62 broadcasts multi-tab-aware online/offline party presence. Stage 63 elects an online successor and promotes its latest synchronized snapshot when the original host is offline. This is best-effort: unsynchronized host changes can be lost, and recovery is not guaranteed if no eligible member remains online or multiple tabs for one account create competing candidates.
- Current release status must always be checked against the actual latest main commit, GitHub Actions run, and Render deployment before making a release claim.
