# PLANETARY DOMINION — MASTER PROMPT REQUIREMENT TRACEABILITY

This document expands the high-level acceptance matrix into a numbered checklist matching all 30 sections of the user's master development prompt. It is intentionally conservative: source presence and automated tests do not prove visual quality or real-device behavior.

## Status legend

- [PASS] Implemented and covered by automated regression/integration tests.
- [CODED] Implemented in the game; human visual, real-device, or broader end-to-end review remains.
- [LIMIT] Partially implemented or has a known functional/scope limitation.
- [BLOCKED] Requires an external device, production credential, or real-world test environment unavailable to this development session.
- [INTENTIONAL] Excluded because the master prompt explicitly says not to add it.

## 1. Preservation and project continuity

- [PASS] Continue the existing LilLeeFR/planetary-dominion repository and its existing HTML/CSS/JavaScript, backend, database, accounts, saves, multiplayer, and game modes.
- [PASS] Preserve existing account/save schemas and migration compatibility; regression tests cover legacy save loading and backend contracts.
- [PASS] Keep AI civilizations and AI warfare behind Solo Play Against AI guards; multiplayer and standard modes do not receive AI factions.
- [CODED] Keep desktop and iPad Safari compatibility in the implementation; physical iPad review remains outstanding.

## 2. Accounts and passwords

- [PASS] Login and Create Account password visibility toggles, including accessible eye/eye-off states.
- [PASS] Password confirmation, duplicate-username prevention, clear login/registration errors, and no implicit account creation during login.
- [PASS] Secure password hashing, authentication/session persistence, and backend account integration tests.
- [BLOCKED] Final production-account login and cloud-save round-trip require production credentials and a real production account.

## 3. Solar-system, planetary, and first-person camera

- [PASS] Solar-system and planet selection, orbital camera, Pioneer route plotting, travel duration, arrival state, docked-planet entry gating, and live camera follow of the travelling Pioneer (Stage 75 Playwright regression).
- [CODED] Planetary view stays still unless the user deliberately rotates it; zoom transitions connect system, planet, and surface exploration.
- [CODED] Smooth continuous zoom-to-first-person entry is implemented without a separate Explore button.
- [LIMIT] Pioneer travel is route-and-timer based; direct free-flight piloting is not implemented. The requested physical route journey and arrival gating are implemented.
- [BLOCKED] Human visual review of all camera transitions is still required.

## 4. First-person planetary exploration

- [PASS] Walking, running, jumping, look controls, collision, slopes, gravity, and saved player coordinates have automated coverage.
- [PASS] A visible suit avatar now exists in the planetary scene with torso, chest armor, collar, backpack, arms, gloves, legs, and boots; it follows position, heading, jump height, and locomotion gait.
- [PASS] First-time City Center spawn, saved-position restoration, explicit City Center/discovered-waystone overrides, and the exterior physical return building are implemented. Stage 71 main CI run #571 and Render deployment are verified; visual review remains outstanding.
- [PASS] Physical return interactions are restricted to nearby valid return points; remote UI bypasses are blocked.
- [CODED] Avatar/terrain visual alignment and animation quality still need human desktop/iPad review.

## 5. Waystones and return points

- [PASS] Waystone generation, distinct glowing structures, discovery persistence, and map markers.
- [PASS] Discovered waystones and City Center can be explicitly selected as later starting points; saved position remains the default.
- [PASS] Waystones do not reveal undiscovered map regions and are valid physical return points only when discovered and reached.

## 6. Procedural terrain, chunks, and performance

- [PASS] Deterministic spherical surface generation, streamed chunks, pole/circumference traversal, chunk persistence, rivers/lakes, and biome-aware terrain have automated coverage.
- [CODED] Mountains, valleys, plains, forests, deserts, rocky/snow/ice terrain, water/coastlines, and alien geological formations are generated through the biome/terrain systems.
- [CODED] Nearby chunk loading, distant cleanup, caching, and level-of-detail/adaptive rendering controls are implemented.
- [BLOCKED] No physical iPad Safari profiling has been performed; frame-time, memory, and thermal behavior on actual iPad hardware remain unverified.
- [CODED] Seam quality and terrain art direction still require human visual review.

## 7. Points of interest and searchable containers

- [PASS] Planetary POI categories, deterministic placement/discovery, persistent rewards, and orbital-marker hiding have automated coverage.
- [CODED] POI structures use distinct procedural silhouettes/materials; visual quality review remains.
- [PASS] Searchable containers award their contents once and persist the result.
- [INTENTIONAL] No POI building interiors are included.

## 8. Planetary animal scanner

- [PASS] Scanner targeting is restricted to living animals; plants, minerals, buildings, vehicles, and other objects are not scan targets.
- [PASS] Species identification, scan progress, completion records, and scanner feedback are connected to the wildlife/research systems.

## 9. Wildlife and ecosystems

- [PASS] Multi-biome species catalog, deterministic species-specific silhouettes/proportions, role anatomy, facial features, fangs/incisors/beaks, armor, horns, claws/hooves, antennae, fins/gills, and wings have automated model-construction coverage.
- [PASS] Living creatures and remains align to the spherical surface; flight takeoff/landing, jaw, wing, fin, antenna, limb, body, head, and tail animation are implemented.
- [CODED] Food chains, hunting, fleeing, feeding, resting, social behavior, population change, reproduction, and juvenile persistence are implemented and regression-tested.
- [CODED] The procedural creatures are not final hand-authored AAA assets; species-specific visual quality needs human review on desktop and iPad.

## 10. Biological research and animal gallery

- [PASS] Scan, kill, physical corpse approach, sample collection, one-time species research reward, saved research entries, and gallery persistence are covered by tests.
- [CODED] The gallery includes a creature silhouette image, description, planet, biome, diet, size, research status, discovery/sample information, and explicit behavior descriptions.
- [PASS] Gallery entries use hidden/unknown counts for undiscovered lifeforms rather than revealing their identities.

## 11. Animal research missions

- [PASS] Missions focus on species discovery, scanning, physical sample collection, research completion, rare species, and planet gallery completion.
- [INTENTIONAL] No rescue, missing-crew, abandoned-colony rescue, or unrelated mission categories are added.

## 12. Planetary vehicles

- [PASS] Rover, buggy, armored vehicle, and hovercraft classes have research gating, physical deployment/entry/exit, physics, handling, storage, and persistence coverage.
- [CODED] Vehicle models, suspension/hover behavior, steering, damage, lights, sounds, and transitions are implemented; visual quality and real-device handling still need review.
- [BLOCKED] Actual Xbox/keyboard/touch driving on physical hardware remains unverified.

## 13. Planetary exploration map

- [PASS] Top-right mini-map, player position/orientation, explored fog, discovered landmarks/waystones/POIs, fullscreen expansion/close, and saved exploration data have regression coverage.
- [PASS] Both maps retain discovered pins after chunk unloads and route to the nearest discovered approved building/mine, landed Pioneer, City Center, or discovered waystone. Undiscovered destinations remain hidden; Stage 71 regression CI passed.

## 14. Equipment and weapon menu

- [PASS] Equipment menu, exactly two personal weapon slots, research-locked items, costs, unlock deductions, and save persistence are implemented and tested.
- [PASS] Solo Play Against AI pauses its simulation for equipment selection.
- [PASS] Multiplayer/shared simulation is not paused by one player's equipment menu.

## 15. Exploration upgrades

- [PASS] Movement, scanning, suit, vehicle, and resource-collection upgrade categories have research costs/levels and gameplay effects.
- [PASS] Upgrade unlocks and levels persist in saved player progression.

## 16. Personal energy weapons

- [PASS] Separate personal armory, primary/automatic and sidearm/pistol slots, research gates, heat/cooling, and infinite-ammunition behavior.
- [PASS] Visible projectiles travel through the scene, collide with targets, and apply damage; invisible hitscan is not the primary firing path.
- [CODED] Distinct weapon models, recoil, charging, cooling, impacts, and sound effects are implemented; weapon art/animation needs human visual review.

## 17. Exploration progression

- [PASS] Species discovery, completed research, points, waystones, landmarks, explored-map data, and progression saves are connected.
- [INTENTIONAL] No underground cave exploration or unrelated rescue mission categories.

## 18. Research tree

- [PASS] Branching technology categories, prerequisites, costs, unlocks, levels, and gameplay effects are integrated across ships, weapons, buildings, defenses, colonization, vehicles, exploration, and biology.
- [CODED] Balance and long-run progression pacing still require extended playtesting.

## 19. Planetary buildings and mining

- [PASS] Mines are placed only on valid resource deposits; deposits/resources, mine production, upgrades, building upgrades/repair, and save persistence are implemented.
- [PASS] Newly placed buildings assemble visibly using a holographic scaffold, support pylons, moving construction drone, and scale-up animation. The effect pauses with the simulation and clears safely when switching worlds; PR #64 CI and Render deployment are verified.
- [LIMIT] The construction sequence is visual; building functionality and production are available immediately rather than waiting on a new resource-consuming construction timer.
- [PASS] A biome-accented City Center plaza with exterior service structures, beacon, Pioneer walkway, and physical return point is merged in Stage 71; CI and Render deployment verified.
- [CODED] Production balance and visual placement still need extended playtesting.

## 20. AI civilizations and empires

- [PASS] AI factions, personalities, identity, economy, research, colonization, buildings/mines, fleets, expansion, diplomacy, trade, alliances, rivalries, and war decisions are implemented and tested.
- [PASS] AI factions are restricted to Solo Play Against AI.

## 21. Space and planetary warfare

- [PASS] Fleet classes/composition, strategic battle resolution, ship losses, retreat, blockade, invasion, defense ratings, orbital-station levels, capture, and AI-versus-AI conflict are implemented in Solo Play Against AI.
- [PASS] Physical orbital station models and planetary defense turrets are rendered from player/AI station and defense levels; station orbit and turret-head tracking animate in planet view. Rendering is capped at three station models and four turrets per planet for performance; PR #70 and main CI passed, and Render deployment `dep-dc8q3ve417fc73a42an0` is Live.
- [PASS] Stage 74 adds a replayable 3D tactical view with five ship classes, line/wedge/screen formations, visible energy projectiles, impacts, destruction effects, and recorded fleet losses/retreat. The replay uses the existing renderer and does not pause the strategic simulation. PR #71 run #614 and main run #615 passed full validation and PostgreSQL/browser integration; Render deployment `dep-dc8q7g4ipgvc739jtdgg` is Live.
- [LIMIT] Strategic battle resolution remains authoritative; the 3D tactical view visualizes the saved fleet snapshots and recorded result. It does not provide direct ship piloting or physics-based tactical combat.
- [PASS] AI warfare is not enabled in multiplayer or standard modes.

## 22. Planetary environments

- [PASS] Planet-specific biomes, day/night, gravity, atmosphere, weather/storm effects, and environmental consequences have automated coverage.
- [CODED] Lighting, weather, and biome visuals still need human review on desktop and iPad.

## 23. Universal controls

- [PASS] Keyboard/mouse, touch, and Gamepad API mappings are implemented across exploration, menus, building, research, vehicles, map, and solar-system interactions.
- [BLOCKED] Actual Xbox controller testing on a physical console/controller is not available in this environment.
- [BLOCKED] Actual iPad Safari touch testing is not available in this environment.

## 24. Dedicated controls menu

- [PASS] Touchscreen, Xbox controller, and computer control pages are implemented and reflect the game's current action mappings.
- [CODED] Physical controller navigation through every menu still needs hardware verification.

## 25. Saves and multiplayer reliability

- [PASS] Account, login, save validation/recovery, autosave, legacy migration, cloud-save contracts, parties, friends, presence, reconnect, retry, coordinated host-claim logic, and WebSocket heartbeat cleanup have automated backend/PostgreSQL/regression coverage. Stage 76 adds periodic ping/pong checks and terminates sockets that fail to respond so stale connections stop appearing online.
- [LIMIT] Multiplayer host recovery remains best-effort; unsynchronized host state can be lost, and no successor can be elected if all eligible members are offline. It is not a server-authoritative simulation.
- [BLOCKED] A real two-device host-disconnect/reconnect test and production PostgreSQL/cloud-save round-trip have not been performed.

## 26. Performance and optimization

- [PASS] Chunk streaming, distance-based LOD, adaptive pixel ratio, culling, update budgets, cleanup/disposal, and reduced background simulation are implemented and regression-covered.
- [PASS] Stage 77 pauses the requestAnimationFrame game loop while the document is hidden, cancels any queued frame, and restarts with a reset frame delta when the tab becomes visible. This avoids repeated hidden-tab animation callbacks and prevents a large resumed delta.
- [PASS] Added `scripts/test-performance-optimization.js` to validate adaptive touch/desktop pixel-ratio caps, decoration instance budgets, distance LOD and geometry disposal, scene cleanup, simulation cadence, and hidden-tab animation suspension/resume. Registered in GitHub Actions.
- [PASS] Existing desktop and touch-emulated browser smoke tests remain part of backend integration CI; automated checks are not a substitute for physical-device profiling.
- [BLOCKED] Actual iPad Safari memory, frame-time, thermal, and long-session profiling remain unverified.

## 27. Final bug audit and acceptance testing

- [PASS] GitHub Actions runs full game validation, browser smoke tests (desktop and touch-emulated), backend/PostgreSQL integration, and system-specific regression suites.
- [CODED] The Playwright suite now enters first-person and verifies the real Three.js player avatar; visual art-direction review and a full human playthrough remain.
- [BLOCKED] Full manual desktop playthrough, physical iPad test, physical Xbox test, real multiplayer devices, and production-account tests remain outstanding.

## 28. Final delivery

- [PASS] Complete current index.html, startup-screen copy/download, standalone index.html.html synchronized byte-for-byte, and a regression test enforcing parity.
- [PASS] Full source repository, backend, GitHub main-branch ZIP, Render deployment, handoff, and acceptance matrix are maintained.
- [CODED] Final release report and this traceability document are kept current as stages merge.

## 29. Final completion rule

- [PASS] Every numbered section in the master prompt is represented here with an explicit status.
- [PASS] Known limitations and external blockers are stated instead of being reported as completed.
- [CODED] Final sign-off remains conditional on the blocked real-device/production tests and human visual review.

## 30. Command restriction

- [PASS] No game implementation began before the exact START CODING command was given.
- [PASS] Subsequent development has been performed against the existing repository and preserved project history.

## Current external sign-off blockers

1. Physical iPad Safari testing and performance profiling.
2. Physical Xbox controller testing across gameplay and menus.
3. Full manual desktop playthrough and visual review of planet, animal, vehicle, weapon, and building art.
4. Real two-device multiplayer disconnect/reconnect and host-recovery test.
5. Production PostgreSQL, production account, and cloud-save round-trip verification.

These blockers do not mean the corresponding code is absent; they mean the required real hardware/production validation has not been performed.


## Stage 75 — Travelling Pioneer camera follow

- [PASS] The ship panel exposes Follow traveling Pioneer only while the Pioneer is in transit; the camera target tracks the moving ship marker, zoom/orbit remain available, manual pan/planet selection releases follow, and the toggle stops cleanly.
- [PASS] Playwright smoke coverage validates live route movement, target tracking, button visibility, and follow reset. PR #72 run #629 (`47162755460`) passed full validation and PostgreSQL/browser integration.
- [PASS] Standalone index.html.html was synchronized byte-for-byte with the updated index.html and the existing delivery validation passed.


## Stage 76 — WebSocket heartbeat and multiplayer connection reliability

- [PASS] Added a server-side 30-second WebSocket heartbeat sweep. Each live connection is marked pending before ping; a pong restores its live state.
- [PASS] Connections that miss the previous heartbeat response are terminated on the next sweep. Ping failures are also terminated, allowing the existing last-socket-close path to publish offline party presence and preventing stale sockets from being treated as online host-election candidates.
- [PASS] Heartbeat timer is unreferenced so it does not hold the Node process open, and is cleared when the HTTP server closes.
- [PASS] Added `scripts/test-websocket-heartbeat.js` covering pong acknowledgement, stale socket termination, ping exceptions, periodic scheduling, and timer lifecycle; wired it into the GitHub Actions validation workflow.
- [BLOCKED] Real two-device host-disconnect/reconnect and production PostgreSQL/cloud-save round-trip testing still require external devices and production credentials.


## Stage 77 — Requirement 26: hidden-tab performance and animation scheduling

- [PASS] Replaced the continuously rescheduled hidden-tab animation callback with a guarded scheduler that tracks the pending requestAnimationFrame identifier.
- [PASS] On document hide, cancel any queued frame and clear the frame handle; preserve the existing input reset and save behavior.
- [PASS] On document visibility restoration, reset the frame timestamp and schedule exactly one new frame. This prevents a large delta spike and avoids duplicate loops.
- [PASS] Added and CI-wired `scripts/test-performance-optimization.js`, covering the existing adaptive pixel-ratio caps, touch decoration budget, distance LOD geometry replacement/disposal, scene resource cleanup, simulation/background cadence, and the new visibility lifecycle.
- [BLOCKED] Real iPad Safari memory pressure, thermal behavior, sustained frame-time profiling, and long-session stability still require physical hardware.


## Stage 78 — Requirement 27: final bug audit and acceptance gate

- [PASS] Added `scripts/test-final-acceptance-audit.js` as a final CI gate. It verifies byte-for-byte parity between `index.html` and `index.html.html`, parses every inline game script, checks every Node script referenced by the GitHub Actions workflow exists and is unique, and requires the browser, PostgreSQL, controls, multiplayer heartbeat, performance, acceptance, and traceability suites.
- [PASS] The audit verifies that all 30 master-prompt sections have explicit status classifications and that physical iPad Safari, physical Xbox, manual desktop, two-device multiplayer, and production PostgreSQL blockers remain disclosed.
- [PASS] The audit also checks that the Node runtime requirement, backend entry point, Render configuration, and Stage 78 handoff entry are present.
- [BLOCKED] Automated CI cannot perform a human full-game visual playthrough, physical iPad Safari/Xbox testing, real two-device multiplayer, or production-account/database acceptance. These remain explicit release sign-off requirements.
- [PASS] GitHub Actions run #672 (`47174616426`) passed both the complete validation job and backend-integration job, including PostgreSQL integration and desktop/touch-emulated Playwright browser smoke tests.


## Stage 79 — Requirement 28: final delivery package

- [PASS] Added `DELIVERY_MANIFEST.md` with the live game, repository, complete current-main ZIP, standalone HTML, handoff, acceptance, and traceability links; local run instructions; deployment/data-preservation guidance; and explicit external sign-off blockers.
- [PASS] Refreshed `README.md` so its release information no longer stops at Stage 74. It records the verified Stage 78 code commit, CI run #675, Render Live deployment, standalone HTML behavior, and all current download/documentation links.
- [PASS] The complete project ZIP is available from GitHub's current `main` branch archive. The archive includes the committed source, standalone HTML, backend, tests, CI workflow, Render configuration, and documentation. Secrets and production database credentials are not included.
- [PASS] Existing HTML export and copy/download actions remain covered by `scripts/test-html-delivery.js`; byte-for-byte source/standalone parity is covered by the final acceptance audit.
- [PASS] Stage 78 code commit `0f84a8d5020ef440318f67e91ebd297b86a97d7e` passed GitHub Actions run #675 (both validation and backend-integration jobs) and Render deployment `dep-dc8rbbehg3cs73dr3no0` is Live.
- [BLOCKED] Physical-device testing, human visual review, real two-device multiplayer, and production account/database acceptance remain external release sign-off items; the delivery package does not misrepresent them as passed.


## Stage 80 — Requirement 29: final completion rule

- [PASS] Audited all 30 numbered master-prompt sections; each has at least one explicit status classification in this traceability document.
- [PASS] Confirmed known implementation limits and external validation blockers are recorded as limitations/blocked items rather than being described as completed acceptance.
- [CODED] Kept final sign-off conditional on physical iPad Safari testing, physical Xbox testing, human desktop visual review, real two-device multiplayer recovery, and production account/PostgreSQL/cloud-save round-trip verification.
- [PASS] Strengthened `scripts/test-final-acceptance-audit.js` to assert the exact Requirement 29 traceability, limitation-disclosure, and conditional-sign-off statements, as well as Requirement 30's exact START CODING authorization and existing-repository continuity statements.
- Final completion remains conditional; this documentation and CI audit do not substitute for the outstanding external tests.


## Stage 81 — Requirement 30: command authorization and project continuity

- [PASS] Confirmed the user supplied the exact `START CODING` authorization before implementation began; no implementation work was initiated before that authorization.
- [PASS] All subsequent work continued in the existing `LilLeeFR/planetary-dominion` repository on `main`, preserving the existing game, backend, database integration, player-save model, deployment service, and project history rather than replacing the project with a new demo.
- [PASS] The Stage 80 final acceptance audit explicitly asserts both Requirement 30 statements, and GitHub Actions run #684 passed the full `validate` job, including the final acceptance audit and all registered regression scripts.
- [PASS] GitHub Actions run #684 also passed `backend-integration`, including PostgreSQL account/save/party integration and desktop/touch-emulated Playwright browser smoke tests.
- [PASS] Render deployment `dep-dc8rp168n64s738gq7n0` for commit `2997915b92560ea3824f131b44232ea4e4a0a737` is confirmed Live.
- [BLOCKED] Requirement 30's process restrictions are satisfied, but full game release acceptance remains conditional on the external sign-off items listed above; this stage does not waive them.
