# Planetary Dominion — Master Prompt Acceptance Matrix

**Audit baseline:** Stage 69 main merge commit `d5d1200498e5717a8408e1bb4dd70ba1b26af983`.

**Meaning of status:** “Implemented / automated-tested” means the feature exists in the project and its available regression/contract tests pass. It does not mean a human has visually played every scenario on a physical device.

## Requirement-by-requirement status

| # | Master-prompt requirement | Status | Evidence / remaining verification |
|---:|---|---|---|
| 1 | Account creation/login, password reveal, confirmation, unique usernames, hashing, sessions, existing accounts | **Implemented / automated-tested** | Stage 65 uses accessible inline eye/eye-off icons, dynamic labels, `aria-pressed`, and synchronized password/confirmation visibility. Stage 65 PR run #345 and main run #349 passed game validation and PostgreSQL integration jobs. Backend contract tests cover hashing/session/security; a live user-account round trip against production PostgreSQL was not performed in this audit. |
| 2 | Solar-system, planet, and first-person camera transitions; Pioneer travel required | **Implemented / automated-tested** | Stages 49 and 54 test travel/arrival/docking and direct zoom entry. |
| 3 | First-person walking, running, jumping, collision, finite spherical surface, City Center first landing, physical return, saved position, visible player avatar | **Implemented; Stage 71 CI pending; visual review outstanding** | Stages 42–45 cover movement/terrain/return. Stage 70 adds the animated physical suit avatar. Stage 71 adds a biome-accented planetary City Center with exterior service structures and a path to the landed Pioneer; first-time spawn is inside the plaza; later visits restore the last saved position by default, while an explicitly selected City Center or discovered waystone overrides it. |
| 4 | Waystones discovered physically, saved, map-visible, optional later starting point | **Implemented / automated-tested** | Discovery/return tests plus Stage 54 preference; only discovered waystones are selectable and saved position wins on return. |
| 5 | Procedural biomes, spherical chunks, mountains/valleys, water, rivers/lakes, frozen and dry channels | **Implemented / automated-tested; visual review outstanding** | Stages 44 and 56; deterministic spherical hydrology tests. Actual visual appearance still needs browser/iPad review. |
| 6 | External POIs with searchable containers and one-time rewards; no interior-building requirement | **Implemented / automated-tested** | Stage 47 POI/discovery/reward regression suite. |
| 7 | Animal-only scanner; scan is not research completion | **Implemented / automated-tested** | Stage 48 biological research tests verify living-animal targeting and exact-individual scan gating. |
| 8 | Distinct wildlife species, behaviors, food chain, populations, reproduction, juvenile lifecycle | **Implemented / automated-tested; visual review outstanding** | Stages 45 and 53; Stage 69 adds deterministic species-specific silhouettes and proportions, eyes, jaw/mouth with predator fangs, herbivore incisors and beaks, horns, armor, markings, feet/claws/hooves, gills/fins, antennae, wing structure, and corresponding appendage animation. The anatomy regression test checks all 42 catalog species, smooth takeoff/landing transitions, spherical creature orientation, and spherical corpse placement/fall animation; the test instantiates every catalog model with a lightweight Three.js test double. Actual visual quality still needs human browser/iPad review. |
| 9 | Biological sample collection, species gallery/records, one-time Research Point rewards | **Implemented / automated-tested** | Stage 48 checks scan/sample eligibility, persistent records, and duplicate reward prevention. |
| 10 | Animal-only biological research missions | **Implemented / automated-tested** | Stage 48 mission/catalog tests; no rescue or unrelated mission type was added. |
| 11 | Rover, buggy, armored vehicle, hover vehicle; handling, suspension, collision, lights, damage, storage, persistence | **Implemented / automated-tested; hardware review outstanding** | Stages 39 and 46; Garage and vehicle physics/persistence suites. Physical controller/vehicle feel was not tested on device. |
| 12 | Planetary minimap/full map, fog of war, discovered locations, nearest valid physical return route | **Implemented; Stage 71 CI pending** | Stage 71 extends both maps' dotted route to discovered approved buildings and mines as well as the landed Pioneer and discovered waystones. Hidden locations remain excluded; route records are synchronized with current physical return-point eligibility. |
| 13 | Equipment menu pauses Solo Play Against AI only; multiplayer simulation never pauses | **Implemented / automated-tested** | equipmentSimulationPaused() explicitly requires solo mode and no multiplayer role. |
| 14 | Exploration equipment upgrades with real effects and persistence | **Implemented / automated-tested** | Existing movement/scanner/suit/vehicle upgrades plus Stage 57 integrated research effects and Field Salvage upgrade. |
| 15 | Personal weapons separate from ship weapons; visible traveling projectiles, collision, damage, heat/cooling | **Implemented / automated integration checks; visual review outstanding** | Personal armory has projectile travel/impact and per-weapon heat/cooling code. Actual firing/impact visuals need browser play testing. |
| 16 | Exploration progression, discoveries, research points, landmarks, waystones, map completion | **Implemented / automated-tested** | Stages 40–48 and 53–57 cover exploration, discoveries, biological rewards, waystones, and persistent upgrades. |
| 17 | Branching research for engines, ship weapons, buildings, production, defense, civilization, armory, vehicles, exploration, biology | **Implemented / automated-tested** | Existing research catalog plus Stage 57 vehicle/exploration/biology branches with prerequisites, levels, specialization, existing currency, and gameplay effects. |
| 18 | Deposit-bound mining, construction costs/requirements, production, buildings and upgrades | **Implemented / automated-tested** | Existing deposit eligibility and mine-placement flow; existing economy/production code and earlier integration coverage. |
| 19 | AI civilizations, identities, economies, research, expansion, diplomacy, trade and rivalries | **Implemented / automated-tested** | Stage 50 AI civilization tests. |
| 20 | Solo-only space/planetary warfare, fleets, invasions, defenses, AI-vs-AI; no AI warfare in multiplayer | **Implemented / automated-tested** | Stage 50 tests explicitly cover solo-only mode and multiplayer isolation. |
| 21 | Planet environments, gravity, atmosphere/survival, day/night, lighting, weather | **Implemented / automated-tested; visual review outstanding** | Stages 52 and 58 cover day/night and weather gameplay. Stage 66 (PR #55; merge commit `50c7b2490fdb61e5f7e61112cace390c0176ff54`) adds biome-specific sky/fog/ambient profiles blended with saved day/night and weather, including layered storm flashes. PR run #361 (`47131909380`) and push run #360 (`47131898945`) passed game validation and PostgreSQL integration. `scripts/test-atmosphere-visuals.js` and the updated day/night test cover the deterministic visual-state logic. Human browser visual review remains outstanding. |
| 22 | Touch, keyboard/mouse, and Xbox controller gameplay controls | **Implemented / automated-tested; physical Xbox test outstanding** | Existing input/gamepad polling and movement/control regression suites. Hardware and non-standard controller mappings were not tested. |
| 23 | Dedicated Touchscreen, Xbox, and Computer controls pages with visual Xbox layout | **Implemented / automated browser-tested** | Stage 68 Playwright smoke tests open the controls center, verify the menu overlay closes correctly, and navigate Xbox and Computer tabs. Physical controller navigation remains untested. |
| 24 | Account/save compatibility, autosave, cloud/local saves, friends, parties, reconnect and multiplayer reliability | **Implemented / automated contract-tested; live integration outstanding** | Stages 51 and 60–64 cover backend contracts, signaling reconnection, WebRTC replacement peers, party presence, best-effort snapshot recovery, and PostgreSQL account/save/friends/party integration. Stage 67 (main merge `d839c0d532291f595ee6fc55dd16a19e93b2b7d5`, PR #60) adds PostgreSQL-backed, per-party/per-game-session host claims. The server locks the party row, keeps the original host as target while online, otherwise selects the earliest online successor, and grants a 12-second claim to one authenticated WebSocket connection only. PR run #386 (`47134923838`) passed game validation and PostgreSQL 16 integration, including two simultaneous tabs for one guest account and exactly-one-claim assertion. This coordinates elections within the current Render signaling process; it does not make P2P simulation server-authoritative. Unsynchronized host changes can still be lost, no host can be elected when all eligible members are offline, and real two-device recovery remains untested. Production PostgreSQL round trips remain unperformed. |
| 25 | iPad Safari performance and responsive UI | **Implemented / static and automated checks; physical device test outstanding** | Touch-aware terrain/chunk/particle budgets and responsive controls exist. No physical iPad Safari performance session was performed. |
| 26 | Full integration and bug/acceptance testing | **Stage 70 automated suite passed; Stage 71 CI pending** | Stage 70 PR run #471 (`47143154392`) passed full validation and PostgreSQL/browser integration; main push run #472 (`47143444836`) passed. Stage 71 adds arrival-city and discovered-exit routing regression coverage; its updated CI run is pending. These are not substitutes for physical device or human visual testing. |
| 27 | Full updated HTML, Copy All HTML Code, downloadable HTML, ZIP, handoff and deployment report | **Implemented / automated-tested** | Stage 55 adds startup-screen copy/download. Stage 70 refreshes index.html.html as an exact copy of the complete current index.html and extends scripts/test-html-delivery.js to enforce byte-for-byte equality. The GitHub main-branch ZIP and handoff/acceptance matrix are maintained. |
| 28 | Final checklist classifying completed, partial, untested, and external blockers | **Delivered in this document** | See the external verification list below. |

## External verification still required

These are **not claimed as completed**:

1. Human visual play-through in a desktop browser, including the new day/night, hydrology, weather, wildlife reproduction, and weapon projectile effects. Stage 68 adds automated headless Chromium checks for authentication visibility, controls-center navigation, WebGL solar-system startup/HUD, and touch-emulated layout; this does not replace human visual review.
2. Physical iPad Safari test: touch input, safe areas, orientation, long sessions, chunk streaming, memory, and frame rate.
3. Physical Xbox controller test: standard-mapped controller, focus navigation, button prompts, driving, combat, map, and menus.
4. Live production PostgreSQL test: create/login accounts, existing-account login, cloud save round trip, friends, party join/leave, disconnect/reconnect, and multiplayer session recovery.
5. Two-device multiplayer play test to confirm the shared simulation continues while an equipment panel is open.
6. Exercise signaling reconnect under real network interruption and verify party presence/guest re-invitation. Stages 60–61 restore the signaling channel and request a replacement peer connection from the still-active host. They do not provide authoritative host migration if the host application or browser has shut down.

## Stage 68 — Desktop browser and touch-emulated smoke coverage

- Added `scripts/test-browser-smoke.js` using Playwright Chromium.
- CI now starts the existing application against its isolated PostgreSQL 16 service, verifies login password reveal/hide and create-account confirmation visibility, opens all three controls-center pages, checks WebGL renderer/solar-system labels/HUD/action bar in Solo Play Against AI, and checks a 1024×768 touch-emulated authentication/menu layout.
- Fixed a real UI integration defect: opening the Controls Center from the main menu now closes the menu overlay first, so the guide is not obscured by the previous modal.
- These tests are headless Chromium plus touch emulation. They do not prove physical iPad Safari, physical Xbox controller behavior, human visual quality, production database operation, or two-device multiplayer.
- Stage 68 is not complete until its pull request CI passes, it is merged, and the Render deployment is confirmed Live.

## Stage 69 — Species-specific wildlife anatomy and animation detail

Status: Merged and deployed.

- Expanded all 42 fauna species with deterministic body/head silhouettes and proportions, detailed facial anatomy, species-specific fangs/incisors/beaks, markings, crests, armor, horns, role-appropriate feet, antennae, aquatic gills/fins, and wing structures.
- Added jaw, antenna, dorsal, fin, wing, limb, body, head, and tail animation; flying creatures use smooth takeoff/landing altitude transitions.
- Fixed spherical-world integration: living creatures align to the local globe tangent frame, and animal remains are positioned, oriented, and animated on the spherical surface.
- Corrected stale in-game Field Guide limitations so implemented hydrology, weather/atmosphere, and AI planetary capture are not described as unfinished. It explicitly states that Pioneer travel is route/timer-based, not direct free-flight.
- Added scripts/test-wildlife-anatomy.js; it instantiates and checks all 42 species models using a lightweight Three.js test double and validates deterministic profiles, anatomy, flight transitions, spherical orientation, and corpse placement/fall.
- PR #62 merged as d5d1200498e5717a8408e1bb4dd70ba1b26af983. CI run #433 (47140545830) passed both game validation and PostgreSQL/browser integration. Render deployment dep-dc8oplom7kps7381v2cg confirmed Live.
- Human visual review on desktop and iPad remains outstanding.

## Stage 70 — Visible first-person player avatar

Merged into `main` via PR #63: https://github.com/LilLeeFR/planetary-dominion/pull/63

- Main merge commit: `0b23543de981e2d8b0afcc31da9770cd9697764c`.
- PR CI run #471 (`47143154392`) passed both full game validation and PostgreSQL/browser integration; main push run #472 (`47143444836`) passed.
- Render deployment: `dep-dc8ovkm7bikc73b95o60` — confirmed `live`.
- Added a visible planetary exploration suit avatar with torso/chest armor, collar, backpack, shoulder pads, articulated forearms, gloves/fingers, legs, and boots. The first-person camera acts as the avatar's head.
- The avatar follows player position, heading, jump height, walking/running gait, and hides while driving or after leaving exploration.
- Browser smoke testing exposed unsupported `T.CapsuleGeometry` usage in the landed Pioneer, avatar torso, and crashed-ship POI. Replaced those with core cylinder/sphere composites; the real browser test now verifies successful first-person entry and avatar construction.
- Added `scripts/test-player-avatar.js`, verified replacement of the avatar does not accumulate disposed scene groups, and refreshed `index.html.html` to match `index.html` byte-for-byte.

## Stage 71 — Planetary City Center and complete exploration exit routing

Implemented on `stage-71-arrival-city-and-map-exit-routing`; CI verification and merge are pending.

- Added a deterministic, biome-accented planetary City Center with a circular landing plaza, central beacon, exterior service structures, lighting, a segmented walkway, and a separate Pioneer landing pad.
- First-time exploration starts at the City Center. On later visits the saved position is the default; a player can deliberately select City Center or a previously discovered waystone to override it. The selection UI distinguishes Last Saved Position, City Center, and discovered waystones.
- Moved the landed Pioneer pad away from the central plaza so the starting area is a usable physical settlement rather than overlapping the ship.
- Terrain decoration, caches, waystones, and wildlife avoid the City Center exclusion radius so the plaza remains clear.
- Registered the City Center as a physical approved return building; it has no interior and requires the existing nearby hold-to-interact return action.
- Updated map discovery records to retain actual `returnPoint` eligibility. Both the small map and fullscreen map now draw a dotted route to the nearest discovered approved building/mine, Pioneer, or discovered waystone; undiscovered locations remain hidden.
- Added `scripts/test-arrival-city-center.js` and CI registration. Updated the deployment-map contract test for the new explicit physical-return flag.
- An earlier Stage 71 CI attempt caught a stale test assertion that expected only a data-level return flag. The test now accepts the explicit physical `returnPoint` field; the updated full CI run is pending.

## Stage and source-of-truth notes

- Stages **34–70** are merged, CI-validated, and deployed. Stage 71 (City Center and map exit routing) is implemented on its own branch and remains pending full CI, merge, and Render verification. Stages 60–67 include party-signaling reconnection, replacement WebRTC peer recovery, live presence, best-effort host succession, PostgreSQL-backed host claims, and backend integration testing.
- Stages **1–33** are not individually documented in the current handoff. Do not infer their stage-by-stage status; inspect the source and original records if those historical stage numbers matter.
- A feature listed as implemented above is not a claim of physical-device visual verification.
- Stage 60 restores the authenticated signaling WebSocket after transient interruption. Stage 61 requests a replacement peer connection from the still-active host after a guest's WebRTC data channel closes. Stage 62 broadcasts multi-tab-aware online/offline party presence. Stage 63 introduced best-effort guest snapshot succession. Stage 67 adds a PostgreSQL-backed, party-row-serialized host claim so only one authenticated WebSocket tab can promote itself for a given party/game session; the claim expires after 12 seconds to permit retry if abandoned. The election still depends on online party presence in the current Render signaling process, does not recover unsynchronized host changes, and cannot elect a host when no eligible member is online. Stage 64 and Stage 67 run isolated PostgreSQL 16 integration coverage in CI; they do not test or alter the production Render database.
- Current release status must always be checked against the actual latest main commit, GitHub Actions run, and Render deployment before making a release claim.
