# PLANETARY DOMINION — CHATGPT CONTINUATION HANDOFF

This file is included so another ChatGPT conversation can continue the existing game without rebuilding it or losing the development plan.

## Live project

- GitHub repository: https://github.com/LilLeeFR/planetary-dominion
- Active branch: `main`
- Render game: https://planetary-dominion.onrender.com
- Render dashboard: https://dashboard.render.com/web/srv-dc7mj3navr4c73d96000
- Render deploys automatically from GitHub `main` on new commits.
- Stage 34 main merge commit: `66df11805711584ad5c9baa351ccd1af960d6056`
- Stage 34 preservation-polish commit: `0ce9ba9d19aacce5be7a327d3daef73d80ccb783`
- Stage 34 pull request: https://github.com/LilLeeFR/planetary-dominion/pull/2
- Stage 34 preservation-polish pull request: https://github.com/LilLeeFR/planetary-dominion/pull/3

## Important development rules

1. Continue the existing game. Do not replace it with a smaller demo, rewrite it from scratch, or remove working systems.
2. Inspect the current repository files before every stage. Treat the current `main` branch as the source of truth.
3. Preserve accounts, password hashing, login, profiles, cloud saves, local saves, multiplayer, friends, parties, signaling, spaceship travel, planets, colonies, buildings, resources, research, missions, diplomacy, AI civilizations, wildlife, vehicles, and all other working systems.
4. Preserve existing player progress. Make save migrations backward-compatible and supply safe defaults for older saves. Never wipe saves.
5. AI warfare is for Solo Play Against AI only. Never add AI warfare to multiplayer.
6. Support desktop, iPad Safari/touch, keyboard/mouse, and Xbox controllers wherever the feature applies.
7. Make changes in a separate stage branch, run checks, open a pull request, review the diff, then merge to `main` only after the stage is complete. The Render service auto-deploys from `main`; verify the actual deployment status before saying it is live.
8. Do not claim a stage is complete if any requirement is unfinished. Do not report partial work as a completed stage. If a stage is too large, split it into smaller stages and clearly state what remains.
9. After the user gives the exact `START CODING` command, audit the complete current project against the latest master development prompt, then continue through all remaining stages/work packages without stopping after each stage or requiring a separate `CONTINUE`. Provide concise milestone reports while continuing. Stop only when all scoped work is complete or a genuine external blocker requires the user's input.
10. Do not ask the user to edit code or run a long manual test checklist. Perform the checks available to you and be honest about any browser/device tests that cannot be automated.
11. For each completed stage, provide a complete project ZIP and an updated continuation guide. Do not include passwords, API keys, environment secrets, or private credentials in handoff files.

## Current repository layout

- `index.html` — main game, UI, rendering, gameplay, exploration, and client-side systems.
- `server.js` — Node/Express backend, account authentication, sessions, saves, multiplayer signaling and related APIs.
- `package.json` — Node dependencies and start scripts.
- `render.yaml` — Render service configuration.
- `README.md` — project documentation.
- `index.html.html` — older HTML artifact retained in the repository; inspect before deciding whether it is still needed. Do not delete it without checking its purpose.

The current game is a large single-page Three.js game with a Node backend. The source is substantial; make targeted changes and avoid wholesale replacement.

## Stage status

### Stage 34 — Camera and Exploration Entry Repair

Merged into `main` and deployed to Render.

- Close-range zoom on a solid planet opens the exploration preparation panel rather than immediately entering first person.
- Camera distance is clamped before passing through the planet.
- Preparation Exit closes only the preparation panel and restores normal planetary camera distance.
- Normal planetary management view does not auto-rotate.
- The existing Pioneer docked/arrival check remains in place.

### Stage 35 — Solar-System Zoom-Out Transition

Merged into `main` and deployed to Render.

- Zooming outward from normal planetary view automatically transitions into the existing solar-system scene.
- The transition starts from the planet camera's current world-space direction and distance, preserving orientation.
- Camera focus smoothly moves from the selected planet to the solar-system center and reveals the star, planets, and orbital paths.
- The previously selected planet remains selected and its information panel returns after the transition.
- Full-system framing no longer uses the previous 1,600-unit cap.
- Mouse wheel, touch pinch, keyboard zoom, and Xbox triggers use the shared zoom handler.
- Active first-person exploration remains outside this zoom path; physical return-point restrictions remain unchanged.
- No separate Solar System button was added.
- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/4
- Merge commit: `6a86380d297c65c3dc7a9a84e3e16c748703177f`

### Stage 36 — Exploration Loadout Interface

Merged into `main` and confirmed live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/5
- Merge commit: `e2a73f407134633f64e3b91d096cd3c25aaaae9a`
- Render deployment: `dep-dc87h03tqb8s73cfv0hg` — `live`.

Implemented:
- Replaced the previous plain equipment panel with a polished, responsive exploration preparation interface.
- Added Overview, Main Weapons, Pistols, Modifications, and Garage sections.
- Added live Military Research, Science Research, and Biological Research balances using the game's existing saved research fields. No new currency was created.
- Main weapon and pistol cards use the real existing weapon definitions and display damage, fire rate, accuracy, range, energy capacity, cooling, description, unlock status, and technology prerequisites.
- Unlocked weapons sort before locked weapons; main weapons and pistols are separate categories.
- Existing weapon equip functions are reused, and the interface refreshes after equipment selection.
- Added a modifications workbench for the currently equipped primary or sidearm, using the existing weapon upgrades and attachments, costs, and gameplay effects.
- Added a Garage overview using the existing four vehicle definitions and real speed, durability, handling, storage, terrain, hover, unlock, and technology data.
- Added saved selection for vehicles already unlocked through the existing technology tree. Locked vehicles cannot be selected. Vehicle deployment and full unlock purchasing remain in their later dedicated stages.
- Added distinct Deploy and Exit to Planet View actions during preparation. Deploy validates a walkable planet and docked Pioneer before starting the existing first-person deployment path. Exit only closes preparation and restores planetary view.
- When equipment is opened during active first-person exploration, the interface shows Return to Exploration instead of a preparation-only Deploy/Exit action.
- Kept the preparation-only panel styling scoped so active exploration equipment does not leave stale preparation styling on other panels.
- Research balances, selected vehicle, and existing equipment data are included in the existing full civilization save object; no old save format is replaced.

Validation:
- Full inline game JavaScript parses successfully.
- Backend `server.js` parses successfully.
- Isolated rendering tests exercised all five loadout sections and compiled every generated inline button handler.
- Verified main weapons and pistols remain separate and unlocked weapons sort before locked weapons.
- Verified unlocked vehicle selection persists through the existing save call and locked vehicle selection is rejected.
- Verified Deploy is blocked when the Pioneer is in transit or at another planet, and succeeds only from the valid preparation state.
- Verified active-exploration equipment does not display preparation-only Deploy/Exit controls or retain preparation-panel styling.
- Real browser visual testing and physical iPad/Xbox testing were not available.

### Stage 37 — Weapons and Research Point Unlocks

Implemented on branch `stage-37-weapon-research-unlocks`; all code-level and isolated behavior tests passed. Pull request and Render release remain.

Implemented:
- Kept the existing 13-weapon catalog and the existing two free starter weapons (Pulse Carbine and Pulse Sidearm).
- Added an individual Military Research Point price for each of the other 11 weapons. Prices: Volt SMG 75, Magnum Arc Pistol 70, Arc Battle Rifle 90, Plasma Rifle 140, Plasma Pistol 110, Scatterwave 155, Needlepoint 160, Phase Pistol 190, Aegis Heavy Emitter 210, Longshot Beam Rifle 220, Nova Disruptor 250.
- Weapon cards show their existing combat stats, description, category, distinct vector model preview, technology requirement, Research Point price, and green/red affordability state.
- Existing Armory technology tiers remain the prerequisite gates. Completing a tier now makes its weapons available for individual purchase; it no longer automatically grants every weapon to new progression.
- Added a confirmation step before purchase. Confirmation rechecks ownership, technology, and current balance; deducts the exact Military Research amount once; adds the weapon to the saved unlock list; equips it in its correct primary or sidearm slot; updates the held weapon model during active exploration; saves; and refreshes the UI.
- Duplicate purchases, cancelled purchases, insufficient balances, and changed balances between confirmation and finalization cannot charge the player.
- Updated the first-person Armory entry point to use the same full loadout and purchase interface.
- Added backward-compatible save migration: old saves that already had the previous Armory and completed the relevant weapon technology retain the weapons that the old game had automatically granted. New Armory progression uses individual purchases. Existing save schema and currencies are unchanged.
- No new currency was added; all weapon purchases use existing `S.mil` Military Research Points.

Validation:
- Full game inline JavaScript and backend `server.js` parse successfully.
- Catalog audit confirmed 13 weapons, 2 starter weapons, 11 individually priced weapons, and no missing prices.
- Isolated tests verified all 13 unique weapon vector previews, affordability states, technology gating, explicit confirmation, exact point deduction, correct slot equip, duplicate protection, cancel/no-charge, insufficient balance, balance recheck at confirmation, and legacy-save migration.
- Physical browser, iPad Safari, and Xbox controller testing are not available in this environment.

Stage 38 was subsequently completed and merged; see the Stage 38 status below.

### Stage 38 — Weapon Modifications

Merged into `main` and deployed to Render at the time of release.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/7
- Feature branch: `stage-38-weapon-modifications-v2`
- Merge commit: `4cd22d95c74618ab57471d26ef95bb0f3f741973`
- Render deployment at release: `dep-dc880hetlv9c7385ddd0`
- Follow-up validation/hardening PR: https://github.com/LilLeeFR/planetary-dominion/pull/8 (merge `c02ea2f36011b77c06859dbba13ae7b3b78cce76`).

Implemented 12 compatible attachments across the 13-weapon catalog, per-weapon saved configurations, confirmation and exact one-time Research Point charging, duplicate/balance protections, real weapon stat/projectile/recoil/thermal effects, and visible first-person attachment geometry. Existing legacy attachment IDs and save compatibility were retained.

The historical Stage 38 handoff package is available on `stage-38-handoff-package`; it is a snapshot of Stage 38, not the current main branch.

### Stage 39 — Vehicle Garage

Merged into `main` and deployed to Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/9
- Merge commit: `9026398bbe48a37c0cd318f1efa749df8c62992c`
- Render deployment at release: `dep-dc889a60tbcc73f6jr10`
- Follow-up Garage stylesheet fixes: commits `657b208862ecf6c575e3c478b782602e7b0a8db2` and `b1565bcfb218893b2dd221229b0076c316407ebd`.

Implemented four distinct vehicles, individual permanent Research Point unlocks, purchase confirmation/cancellation, balance revalidation, duplicate protection, saved ownership and selection, legacy vehicle migration, and deployment of the selected owned vehicle through the existing field-vehicle system.

### Stage 40 — Full-Screen Deployment Map

Merged into `main` and deployed to Render.

- Main pull request: https://github.com/LilLeeFR/planetary-dominion/pull/10
- Main merge commit: `9ef2a828e0b889ee0fb20596aa1294e5f3312b3a`
- Safe-spawn hotfix PR: https://github.com/LilLeeFR/planetary-dominion/pull/11
- Hotfix merge commit: `691d6083217703b0c3ad25eca362f4b39c02a826`
- Render deployments at release: `dep-dc88e34ipgvc73ab8rn0` and `dep-dc88evkipgvc73abajcg`.

Implemented a full-screen destination selector, discovered/approved destination filtering, destination details, safe spawn offsets, cancellation/back behavior, explicit confirmation and revalidation, plus mouse/touch/controller navigation. Hidden waystones and unapproved POIs are filtered.

### Stage 41 — Complete Exploration Deployment

Merged into `main` and deployed to Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/13
- Merge commit: `244fdfe4ac9465346431f4f6e1da1687bd182939`
- Render deployment at release: `dep-dc88obutlv9c7386qo10`.

Returning players restore their saved exploration position and camera orientation by default; first deployment prefers the owned City Center. Active weapon slot, selected weapons, modifications, selected owned Garage vehicle, discoveries, claimed POIs, biological progress, survival state, and parked vehicle record are persisted. Existing v13 save structure and legacy defaults are preserved.

### Stage 42 — Physical Exploration Exit Restrictions

Merged into `main` and currently deployed to Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/14
- Merge commit: `51f2a64e1d065b5a12da1d817031180a25de1a62`
- Current Render deployment: `dep-dc88srou01pc73ebcrpg` — `live`.

Players must physically reach a valid landed Pioneer, discovered/activated waystone, or eligible owned facility and hold the interaction for 1.5 seconds. Release, movement away, target changes, focus loss, and controller disconnect cancel the hold. Remote return via Escape, Tab, controller B, menu, or toolbar is blocked. Exploration state is saved before returning.

### Stage 43 — First-Person Movement and Control Repair

Merged into `main` and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/15
- Feature branch: `stage-43-movement-controls`
- Feature branch final commit: `5b9f7dce71834acdcc76a42ff9e5caf5c859a01e`
- Main squash merge commit: `c3df369be13a709391602b976feda9dff091ed1b`
- Render deployment: `dep-dc890l3rjlhs73egl6s0` — `live`.
- GitHub Actions validation run: `46976888188` — `success`; every job step passed, including the new movement regression test.

Implemented:
- Improved on-foot acceleration and deceleration for steadier walking and sprinting.
- Added multi-pass collision resolution against buildings, waystones, the landed Pioneer, and parked vehicles. Collision correction keeps the player outside the solid object's radius and removes velocity into collision normals so movement can slide along obstacles.
- Replaced the previous near-zero vertical velocity jump condition, which could permit a jump at the apex, with a buffered grounded/coyote-time jump gate. Airborne players cannot double-jump.
- Added subtle movement camera bob and short step/landing audio cues using the existing audio preference and audio context.
- Prevented movement keys from scrolling the browser while first-person exploration is active.
- Ensured touch sprint stops on pointer release, cancellation, or lost pointer capture; controller disconnect clears held sprint and scan inputs.
- Added `scripts/test-movement-controls.js` and wired it into the existing GitHub Actions validation workflow.

Automated movement regression coverage verifies forward/strafe orientation, diagonal normalization, camera-yaw direction, open terrain, building and waystone collision, non-solid POI/deposit pass-through, grounded/coyote jump eligibility, mid-air double-jump prevention, and touch/controller release safeguards.

Preserved existing vehicle driving, weapons and modifications, map/discovery data, save structures, wildlife, and physical return restrictions. No save migration or backend schema change was needed.

Physical browser visual testing and real iPad Safari/Xbox controller hardware testing were not available in this environment. Do not claim those tests were performed.

### Stage 44 — Spherical Terrain and Chunk Persistence

Merged into `main` and deployed to Render; deployment is confirmed Live.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/17
- Feature branch: `stage-44-spherical-terrain`
- Main squash merge commit: `39031a224ae5353340151d5bed96e65df73cf8ef`
- Render deployment: `dep-dc8952kipgvc73aci5og` — `live`.
- GitHub Actions pull-request validation run: `46978509905` — `success`.
- GitHub Actions main-branch validation run: `46978594904` — `success`.

Implemented:
- Centralized spherical coordinate normalization with a bounded longitude seam and repeated pole reflections.
- Corrected pole-crossing chart transforms. Player chart position and tangent velocity, active surface-object positions, wildlife positions/targets/home positions, biological remains, discovered locations, and vehicle records are kept aligned as the chart representation reflects across either pole. Local tangent camera and object orientations are preserved.
- Retained the existing true spherical terrain projection and deterministic planet-type-specific terrain sampling; chunk decoration now uses an explicit stable per-planet/chart-chunk seed.
- Added per-planet persistent chunk records with terrain/chunk version, seed, chunk coordinates, biome, visit count/timestamps, and generated landmark IDs, spherical directions, and claim/discovery state.
- Chunk state is synchronized with the existing exploration save record and survives terrain chunk unload/reload. Existing global discovery, claimed-cache, waystone, wildlife, remains, and parked-vehicle save fields are preserved.
- Added active landmark de-duplication for overlapping spherical chunk windows, disposing duplicate scene geometry/materials safely.
- Bounded saved chunk metadata to the 4,096 most recently visited chunk records per planet.

Automated Stage 44 regression coverage checks longitude seam equivalence, north/south pole physical equivalence, repeated pole normalization, tangent velocity/orientation transforms, deterministic chunk seeds, persistent chunk and landmark state, revisit metadata, duplicate landmark removal, and bounded metadata retention. The complete existing validation suite also passed.

No account, multiplayer, backend, or server schema changes were made. Existing chart-coordinate exploration saves remain supported; no destructive save migration was introduced.

Physical browser, iPad Safari, and Xbox hardware testing were not available in this environment. Do not claim those tests were performed.

### Stage 45 — Wildlife and Ecosystem Persistence

Merged into `main` and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/19
- Feature branch: `stage-45-wildlife-ecosystem-persistence`
- Main squash merge commit: `fd6168d0d2aa63ddba98165e2fc27f28f0dd8799`
- Render deployment: `dep-dc89fkivcj2c73bnatjg` — `live`.
- GitHub Actions pull-request validation run: `46982483325` — `success`; all existing checks and the new wildlife regression test passed.

Implemented:
- Replaced the shared generic animal model with role- and species-specific silhouettes: varied body proportions, head shapes, limb counts, wings, armor/shells, horns, antennae, tails, and mineral/bioluminescent crests.
- Added state-driven body, head, tail, limb, and wing animations for roaming, feeding, resting, hunting, fleeing, and watching.
- Extended predator targeting to include small and flying prey as well as herbivores. Existing player-proximity flee/watch reactions remain active.
- Persisted individual animal position, home and target positions, behavior state/timer, movement phase/seed, speed, yaw, hunger, and energy in the existing per-planet ecosystem record.
- Added bounded, versioned wildlife state (maximum 256 individual records per planet).
- Integrated animals with the spherical terrain chunk lifecycle. Animals outside loaded chunks are snapshotted and removed from the active scene; revisiting a loaded chunk restores their previous state without duplicates.
- Defeated animal records are removed so they cannot reappear from stale snapshots; species with zero population are not restored.
- Preserved existing species IDs, biome catalogs, discoveries, biological scans, remains, samples, and old ecosystem saves. No backend schema or multiplayer changes were made.

Automated Stage 45 regression coverage checks game-script parsing, legacy/default state normalization, state bounds, duplicate/cap behavior, chunk-coordinate boundaries, streamed unload/reload hooks, animation integration, and predator prey roles. The complete pre-existing validation suite also passed.

Physical browser visual testing and real iPad Safari/Xbox hardware testing were not available. Do not claim those tests were performed.

### Stage 46 — Vehicle Physics and Persistence

Merged into `main` and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/21
- Feature branch: `stage-46-vehicle-physics-persistence`
- Main squash merge commit: `947436ed684b4f80e04a8fee89dc8a86c7ed277c`
- Render deployment: `dep-dc89kjuk1f9s73a24or0` — `live`.
- GitHub Actions pull-request validation run: `46984320047` — `success`.
- GitHub Actions main-branch validation run: `46984417536` — `success`.

Implemented:
- Replaced instant vehicle speed changes with rate-limited acceleration, coasting drag, braking-before-reversing, speed-sensitive steering, terrain-grade traction, and reduced wheeled traction in water.
- Added spherical-distance collision checks and impact damage. Disabled vehicles remain parked with cargo intact instead of being deleted.
- Added per-wheel terrain sampling, wheel spin and front-wheel steering, suspension struts, independent wheel height response, and body pitch/roll. Hover vehicles retain magnetic lift and animated propulsion.
- Added dedicated touchscreen THROTTLE, BRAKE, and HEADLIGHTS controls. Keyboard controls: W accelerate, S brake/reverse, A/D steer, Space brake, L toggle headlights. Existing Xbox trigger acceleration/reverse and X exit controls remain compatible.
- Added vehicle save-record version 2: health/max health, cargo, headlights, odometer, damage, engine temperature, disabled status, and last physics save time. Legacy vehicle saves are normalized safely; cargo is bounded by each vehicle's storage capacity.
- Vehicle state is snapshotted while driving, on exit, and during existing exploration autosaves. Parked vehicles restore at their saved position with condition, lights, and cargo intact.
- Collision damage can be repaired near the vehicle using 10 iron and 5 alloy.
- Updated the exploration HUD and in-game vehicle controls guide. Existing Garage unlocks, research costs, selection, cargo transfer, spherical planet movement, player saves, and multiplayer systems remain in place.

Automated regression coverage checks inline JavaScript parsing, legacy vehicle migration, cargo/health bounds, acceleration/deceleration helpers, steering and traction integration, collision damage, suspension sampling, headlights, repairs, touch controls, and parked-state persistence. All existing validation suites passed as well.

Physical browser visual testing and real iPad Safari/Xbox hardware testing were not available. Do not claim those tests were performed.

### Stage 47 — Points of Interest

Merged into `main`; Render deployment and the handoff-only deployment are tracked below after release verification.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/23
- Feature branch: `stage-47-points-of-interest`
- Main squash merge commit: `b8bb13d2c35bc856a6ef1ad641f35c8ff6e897e2`
- GitHub Actions PR validation run: `46994073747` — `success`; all existing suites and the new Stage 47 regression suite passed.

Implemented:
- Added six distinct procedural POI families: alien monuments, ancient ruins, research outposts, crashed ships, geological formations, and searchable supply caches.
- POI catalogs vary by planetary biome (forest, grassland, agricultural, desert, frozen, volcanic, ocean, rocky, and mineral worlds) with distinct silhouettes, geometry, material finishes, and emissive details.
- Landmark placement uses the existing deterministic spherical chunk RNG and IDs derived from normalized globe directions, preserving identity across longitude seams, pole traversal, and chunk unload/reload.
- POIs reuse the existing exploration discovery fog, global spherical map, discovered-location records, and Stage 44 chunk landmark persistence/deduplication.
- Discovered records retain POI category, name, description, biome, and searched/claimed status.
- Physical interaction searches each site and grants deterministic category-specific rewards using only existing inventory resource keys. The existing `claimedPOIs` save field prevents repeat payouts after revisits/reloads; already searched sites report their state.
- No new currency, backend schema, account, multiplayer, or destructive save migration was introduced.

Validation:
- Full inline game JavaScript parse and all existing GitHub Actions suites passed.
- Added `scripts/test-points-of-interest.js` and wired it into `.github/workflows/validate-game.yml`.
- Regression coverage checks all POI families, biome catalogs, spherical placement, map metadata, fog/discovery integration, claimed reward persistence, bounded global discovery, and chunk deduplication.
- Physical browser visual testing and real iPad Safari/Xbox hardware testing were not available; do not claim those tests were performed.

### Stage 48 — Biological Research Completion and Persistence

Merged into `main`, validated by GitHub Actions, and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/26
- Feature branch: `stage-48-biological-research-validation`
- Handoff package branch: `stage-48-handoff-package`
- Main squash merge commit: `01b4747cbf54cb46ef024a12a74a3d04d169bc76`
- Handoff guide pull requests: https://github.com/LilLeeFR/planetary-dominion/pull/27 and https://github.com/LilLeeFR/planetary-dominion/pull/28
- GitHub Actions PR validation run: `46996313207` (run #88) — `success`; every job step passed, including the new biological research suite and all previous regression suites.
- Render deployment: `dep-dc8ankou01pc73eebkgg` — `live`.

Implemented:
- Preserved the existing animal-only scanner, individual creature scanning, wildlife remains, physical sample interaction, permanent research gallery, and saved biological missions.
- Added version 2 normalization for existing `S.bioResearch` records, retaining valid legacy species records and safely bounding stored research point values.
- Consolidated sample missions to one mission per species across the discovered ecosystems, instead of creating repeat sample payouts for the same species on multiple planets.
- Replaced repeated per-planet gallery rewards with one global exobiology gallery milestone.
- Migrated already-claimed legacy sample and gallery mission rewards to the consolidated mission IDs so previous rewards are not paid a second time.
- Strengthened physical sample eligibility: exploration must be active; the saved remains must still exist and be unexpired; saved remains and selected corpse must match by species and individual creature ID; that exact individual must have been scanned; and the remains/species must not already have been sampled/researched.
- Sample collection marks the live corpse and persistent remains record as sampled, adds the permanent species research record, awards the existing Biological Research Points (25 for standard species, 50 for rare species), saves the exploration state, and updates one-time mission rewards.
- Added `scripts/test-biological-research.js` and wired it into `.github/workflows/validate-game.yml`. The test covers legacy reward migration, unique sample missions, global gallery progress, one-time mission payouts, animal-only scanner targeting, exact-individual scan gating, corpse identity/expiry validation, saved sampled state, and duplicate research protection.

Validation:
- GitHub Actions run #88 passed all steps: game/catalog validation, Garage, deployment map, deployment restoration, physical exit restrictions, movement controls, spherical terrain/chunks, wildlife persistence, vehicle physics/persistence, POI persistence, biological research, and backend JavaScript syntax.
- The complete biological research regression test passed.
- Render build succeeded, the server started successfully (`Planetary Dominion listening on 10000`), and deployment `dep-dc8ankou01pc73eebkgg` reached `live`.
- No account, authentication, multiplayer, backend schema, or destructive save migration changes were made.
- Physical browser visual testing and real iPad Safari/Xbox controller hardware testing were not available; do not claim those tests were performed.

### Stage 49 — Solar System and Pioneer Travel Integrity

Merged into `main`, validated by GitHub Actions, and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/30
- Feature branch: `stage-49-solar-system-travel`
- Main squash merge commit: `a0de11ab8e62aa8cb5b124be634d4a523b19a341`
- GitHub Actions push validation run: `46997026268` (run #107) — `success`; all 15 workflow steps passed, including the new Stage 49 travel suite and all previous regression suites.
- Render deployment: `dep-dc8aq1mtlv9c738a91f0` — `live`.

Implemented:
- Audited and retained the existing solar-system display, orbital movement, planet selection, Pioneer ship marker, curved travel path, real-time elapsed travel, fuel consumption, and existing trade-route integration.
- Changed manual Pioneer journey distance to use the current three-dimensional separation of the orbiting origin and destination planets, with a safe legacy fallback when positions are unavailable. Fuel and travel duration are calculated from that distance while preserving existing propulsion technology modifiers and existing balance bounds.
- Saved each new trip's origin, destination, elapsed time, duration, fuel cost, measured distance, and departure timestamp. The Pioneer remains docked at its origin until the trip has actually completed.
- Added safe saved-transit normalization. Valid older in-flight saves without an elapsed-time field derive progress from their saved departure timestamp. Invalid destinations/durations are cancelled safely, and recorded fuel is refunded once within the ship's maximum fuel.
- Kept elapsed travel progress monotonic and bounded. Arrival is applied only to the validated saved destination after the duration elapses; arrival focuses that planet in the solar-system view but does not automatically deploy the player.
- Added destination validation and explicit docked-at-destination checks in the normal travel transition, its delayed landing callback, and the direct planet-entry function. Planet selection, camera zoom, and a second travel request cannot bypass a journey already in progress.
- Scaled the visible Pioneer flight arc to the actual 3D route distance.
- Added `scripts/test-solar-system-travel.js` and wired it into `.github/workflows/validate-game.yml`.

Validation:
- GitHub Actions run #107 passed all 15 steps: game/catalog validation, Garage, deployment map, deployment restoration, physical exit restrictions, movement controls, spherical terrain/chunks, wildlife persistence, vehicle physics/persistence, POI persistence, biological research, Stage 49 solar-system travel, and backend JavaScript syntax.
- Stage 49 regression tests cover 3D route distance, fuel and duration, origin retention during transit, blocking a second journey, preventing direct/early landing, arrival-only docking, legacy in-flight migration, malformed-save recovery and one-time fuel refund, insufficient fuel, and same-planet no-op.
- Render deployment `dep-dc8aq1mtlv9c738a91f0` reached `live` for main commit `a0de11ab8e62aa8cb5b124be634d4a523b19a341`.
- No account, authentication, backend schema, multiplayer, AI warfare, or destructive save migration changes were made.
- Physical browser visual testing and real iPad Safari/Xbox controller hardware testing were not available; do not claim those tests were performed.

### Stage 50 — AI Civilization Completion

Merged into `main`, validated by GitHub Actions, and deployed to the existing Render service.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/32
- Feature branch: `stage-50-ai-civilizations-warfare`
- Main squash merge commit: `6f4ac4830c2bc1a25e6c765b020b2e2b4655ad8d`
- GitHub Actions run #139 (`46998445467`) — `success`; all 17 workflow steps passed, including the Stage 50 AI suite and all previous game regression suites.
- Render deployment for the Stage 50 gameplay merge: `dep-dc8auk8u01pc73eemc5g` — `live`, verified after the build completed.

Implemented:
- Audited and retained the existing faction system: deterministic solo-world faction generation, AI colonies, resource economies, population growth, research, timed Pioneer travel, expansion, cargo shuttles, diplomacy, treaties, fleets, orbital battles, invasions, and victory goals.
- Added safe migration/normalization for legacy faction and colony data, bounded resource and fleet values, valid homeworld/colony references, ship transit/cargo state, research/treaty records, rivalry references, battle records, defenses, stations, and blockades. Existing valid AI progress is preserved.
- Added copper and iron extractors to AI colony infrastructure and ongoing resource production, plus alloy processing from real copper/iron stockpiles. Mining and processing consume colony energy.
- Removed free timer-based AI fleet generation. AI fleet commissioning now requires the faction's own colony brick and alloy stockpiles plus military research, and deducts those costs before adding a ship.
- Hardened AI ship travel and colonization against invalid destinations, active-trip replacement, insufficient fuel, gas-giant colonization, and duplicate colony records.
- Validated treaty types and prevent treaty proposals while the faction is at war; existing relation thresholds and alliance prerequisite remain.
- Hardened combat against invalid participants/targets, self-battles, duplicate active engagements, corrupted saved battles, and repeated resolution. Player and AI invasions update ownership and faction colony rosters.
- Orbital space-battle victories establish saved blockades. Blockades reduce affected player and AI colony production/research; successful invasion clears the blockade.
- Preserved the solo-only boundary: AI faction simulation and warfare do not run in standard/tutorial mode or multiplayer. No multiplayer protocol, accounts, authentication, or backend schema changes were made.
- Added `scripts/test-ai-civilizations.js` and wired it into `.github/workflows/validate-game.yml`.

Validation:
- GitHub Actions run #139 passed all 17 steps, including all existing gameplay regression suites, the new Stage 50 suite, and `node --check server.js`.
- Stage 50 regression tests cover faction generation, safe save migration, resource mining/alloy processing, paid fleet commissioning, AI ship travel and colonization, duplicate/self battle prevention, player and AI invasions, blockade penalties/removal, invalid battle cleanup, and multiplayer isolation.
- Physical browser visual testing and real iPad Safari/Xbox controller hardware testing were not available; do not claim those tests were performed.
- No destructive player-save reset or database migration was introduced.

### Stage 51 — Final Integration

Merged into `main`, validated by GitHub Actions, and deployed to the existing Render service.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/34
- Feature branch: `stage-51-final-integration`
- Main squash merge commit: `76e1bf1decaeb96acb548199b3a69566668e320b`
- GitHub Actions pull-request validation run #154 (`46999168685`) — `success`; all 18 steps passed, including all 13 dedicated gameplay suites, the new backend/cross-system contract suite, and backend JavaScript syntax validation.
- Render deployment: `dep-dc8b0rrrjlhs73ejuml0` — `live` for main commit `76e1bf1decaeb96acb548199b3a69566668e320b`.

Implemented:
- Moved PostgreSQL connection acquisition inside the Express error boundary for cloud-save writes and party create/join/leave. Connection acquisition failures now flow to the normal route error handler instead of escaping from an Express 4 async handler as unhandled rejections.
- Made client release conditional so failed connection acquisition does not trigger a second error in `finally`; successfully acquired clients are still released on success, validation early-return, and error paths.
- Added `scripts/test-backend-contracts.js` and wired it into the existing GitHub Actions validation workflow.
- Added regression assertions for all four guarded connection paths, bcrypt password hashing, hashed/expiring sessions, unique normalized usernames, bounded/versioned cloud saves, concurrent first-write serialization, friendship acceptance, eight-member party cap, WebSocket origin validation, signaling payload limits, and party-member-only signaling.
- Added cross-system presence checks and assertions that every existing gameplay regression suite remains registered in CI.

Validation:
- GitHub Actions run #154 passed all 18 steps, including the complete pre-existing gameplay regression suite and the new Stage 51 integration contracts.
- Backend `server.js` syntax validation passed.
- The dedicated gameplay suites continue to cover weapons/modifications, Garage/vehicle physics, deployment and saved loadout, physical return restrictions, movement/collision/controls, spherical terrain/chunk persistence, wildlife/ecosystems, POIs, biological research, solar-system/Pioneer travel, and solo-only AI warfare.
- No database schema change, account reset, player-save reset, multiplayer protocol change, or destructive migration was introduced.
- Automated contract checks are not a live PostgreSQL integration test and do not replace real user-session testing.
- Physical browser visual testing and real iPad Safari/Xbox controller hardware testing were not available; do not claim those tests were performed.

### Stage 52 — Planetary Day/Night Cycle and Lighting

Merged into `main`, validated, and deployed.

- Main commit: `5eda03122fe7b8799f489e386c3674220fdc9156`
- Added a persistent planetary day/night cycle and drives surface lighting from solar elevation.
- Added day/night transition and integration regression coverage in `scripts/test-day-night.js`.

### Stage 53 — Wildlife Reproduction and Juvenile Lifecycle

Merged into `main`, validated, and deployed.

- Main commit: `f0f6d95890abbf2a7f0d09b5a4a2df8dc7d66531`
- Added species-specific reproduction rates and population caps, with food and prey availability gates.
- Persists reproduction generations, species birth counts, total births, and birth timestamps.
- Spawns nearby juvenile wildlife during active exploration; juveniles grow over time and mature. Legacy wildlife records migrate as adults.
- Added `scripts/test-wildlife-reproduction.js` to the CI workflow.

### Stage 54 — Continuous Zoom-to-Exploration Entry

Merged into `main`, validated, and deployed.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/39
- Main merge commit: `0f572f9a1c8886bb1e7836ab1adae871401fce03`
- Render deployment: `dep-dc8baauk1f9s73a4k470` — `live`.
- Close planetary zoom now enters first-person exploration directly when the Pioneer is docked at the selected solid planet; it blocks entry if the ship is missing, elsewhere, or in transit.
- The equipment loadout remains separately accessible from planetary view and no longer requires a separate Deploy button.
- Adds explicit starting-point selection for Last Saved Position (default), City Center, or a previously discovered waystone. The saved position is restored unless the player deliberately chooses City Center or a discovered waystone, which overrides the saved coordinates on the next visit. Undiscovered waystones cannot be selected.
- The first validation attempt exposed a stale acceptance assertion that required the removed Deploy button. The assertion was corrected to check the preserved legacy handler and optional map confirmation while explicitly forbidding the old button. The subsequent complete CI run passed all 20 validation steps.

### Stage 55 — Standalone HTML Copy and Download

Merged into `main`, validated, and deployed.

- Main commit: `c388d328d062add2d220fcf53a7c154918eab37b`
- Render deployment: `dep-dc8bb6ivcj2c73bpvc00` — `live`.
- Added startup-menu actions for **COPY ALL HTML CODE** and **DOWNLOAD COMPLETE HTML**.
- Both actions use the same complete standalone HTML export. The export removes the server-injected TURN credential script so private server credentials are not copied into the downloadable HTML.
- Added `scripts/test-html-delivery.js` and registered it in CI. GitHub Actions run #196 (`47002338548`) passed all 22 validation steps.

### Stage 56 — Spherical Rivers and Lakes

Merged into `main`, validated, and deployed.

- Main commit: `1b83575a84fbfb742f7bc3066eb61fff5f266202`
- Added deterministic great-circle river segments and spherical lake basins to planetary terrain height and water coloring.
- Hydrology remains seed-driven and consistent across terrain chunks and revisits.
- Added `scripts/test-spherical-hydrology.js`; GitHub Actions runs #204 and #205 passed. Render deployment `dep-dc8bc6gu01pc73ef9qb0` is `live`.

### Stage 57 — Field Salvage Resource Recovery Upgrade

Merged into `main`, pull-request validation passed, and included in the later live main deployment.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/42
- Main squash merge commit: `f4626ad0cd283dcb3c4d1efc0298f87599ff7270`
- Added the Field Salvage Reclaimer to the existing persistent exploration-upgrade catalog. Each of three military-research-funded levels increases rewards from searchable planetary supply caches and POIs by 20%.
- Preserves deterministic base rewards, one-time claim protection, inventory resource IDs, and backward-compatible saves.
- Added `scripts/test-resource-recovery-upgrades.js` and registered it in CI. Final pull-request validation run #214 (`47002891055`) passed all 24 steps, including the new resource-recovery tests, spherical hydrology tests, and backend syntax check.
- Physical browser, iPad Safari, and Xbox controller hardware testing are not claimed.

### Stage 57B — Integrated Vehicle, Exploration, and Biology Research

Merged into main, validated by GitHub Actions, and included in the later live Render release.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/43
- Main squash merge commit: f405357d65a263b6b7c1c32035e7f4e61f20b59f
- Added Vehicle Engineering, Exploration Equipment, and Biological Research branches with prerequisites, two levels, existing military/science Research Points, and Mechanics/Developers specialization gates.
- Vehicle research changes actual speed, acceleration, steering, and traction; exploration research changes scanner range/speed and exosuit movement; biology research changes sample rewards and food-supported reproduction.
- Legacy vehicle technology IDs remain available for old-save compatibility but are hidden from new research purchases so the Garage remains the vehicle-unlock path.
- Pull-request CI validation passed all 26 steps. Render deployment dep-dc8be3e0tbcc73fbjesg was confirmed live before being superseded by the later Stage 58 release.

### Stage 58 — Weather-Driven Exploration Gameplay

Merged into main, full CI passed, and confirmed Live on the existing Render service.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/44
- Main squash merge commit: 3bc54144287dfa5401c65ac0babaed425e2c2896
- Added distinct weather gameplay profiles. Rain, fog, wind, dust storms, sandstorms, heat waves, snow, blizzards, extreme cold, volcanic ash, heat events, and electrical storms affect movement, vehicle traction, scanner range/scan time, and suit exposure.
- Preserved existing weather visuals, planetary day/night lighting, and weather-based production effects.
- GitHub Actions run #236 (47003459377) passed all 26 validation steps.
- Render deployment dep-dc8bf02jnfac73f30jv0 is confirmed live for this main commit.

### Stage 59 — Master Prompt Acceptance and Handoff

Merged into main, fully CI-validated, and confirmed Live on the existing Render service.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/45
- Main squash merge commit: 1d8c2812087ddb4264990b2551c6b7ec33607e66
- Added MASTER_PROMPT_ACCEPTANCE.md with all 28 master-prompt requirements classified and explicit external testing blockers.
- Added scripts/test-master-prompt-acceptance.js to parse the full inline game JavaScript, verify key security/gameplay integrations, and confirm every registered CI test script exists.
- Updated README.md so future work uses the existing GitHub repository, Render service, and production database rather than creating replacements.
- Pull-request validation run #246 (47004165308) passed all 27 steps. Main push validation run #247 (47004233836) passed all 27 steps.
- Render deployment dep-dc8bhk2jnfac73f34750 is confirmed live for this merge commit.
- Full project ZIP: https://github.com/LilLeeFR/planetary-dominion/archive/refs/heads/main.zip
- Acceptance matrix: https://github.com/LilLeeFR/planetary-dominion/blob/main/MASTER_PROMPT_ACCEPTANCE.md
- Full 30-section requirement traceability: https://github.com/LilLeeFR/planetary-dominion/blob/main/MASTER_PROMPT_REQUIREMENT_TRACEABILITY.md

### Stage 60 — Online Party Signaling Reconnection

Merged into `main`, full CI-validated, and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/47
- Main merge commit: `5147e8e55f0495093fc5de5d7d0e61a83a758061`
- GitHub Actions PR run #263 (`47008656413`) passed all 28 validation steps; main push run #264 (`47008722916`) passed all 28 steps.
- Render deployment: `dep-dc8c110u01pc73eg5dgg` — `live`.

- Added automatic reconnect for the authenticated WebSocket used by party presence and friend-to-friend WebRTC signaling.
- Prevents duplicate concurrent sockets, ignores stale socket events, re-subscribes to the current party after reconnect, and uses bounded exponential backoff (1–30 seconds).
- A successful reconnect resets the retry delay. Logging out cancels any pending retry and prevents the old session from reconnecting.
- This restores the party signaling channel after transient network/server interruption. It does **not** migrate the authoritative game host or resurrect a peer-to-peer session after the host has ended it; guests must receive a fresh party invitation from an active host.
- Added `scripts/test-online-socket-reconnect.js` to validate retry, duplicate prevention, party re-watch, backoff reset, and logout safety.

### Stage 61 — Party WebRTC Session Recovery

Merged into `main`, validated, and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/48
- Main merge commit: `13eb2783ba39eeee61ad86168a01fff2f59f4571`
- GitHub Actions PR run #288 (`47123321841`) passed all 29 validation steps; main push run #289 (`47123405215`) passed all 29 steps.
- Render deployment: `dep-dc8ng02vcj2c739ac9gg` — `live`.

- When a party guest's WebRTC data channel closes unexpectedly, the client retains its session identity and schedules bounded reconnect requests (1, 2, 4, 8, and 16 seconds).
- Requests are sent over the authenticated party signaling WebSocket to the original host.
- A still-active host validates the current session, creates a replacement peer connection, and sends a fresh WebRTC offer.
- The guest accepts the replacement offer only for the same session, answers it, and resumes the existing host-authoritative snapshot flow.
- Reconnect retries stop when the replacement channel opens; the multiplayer panel also exposes a manual reconnect action.
- Stale-session requests are rejected. This does not migrate authority if the host application or browser has shut down; that requires a separately designed authoritative host-migration system.
- Added `scripts/test-party-webrtc-recovery.js` to exercise host offer response, guest identity/session preservation, and stale-session rejection.

### Stage 62 — Live Party Member Presence

Merged into `main`, full CI-validated, and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/49
- Main merge commit: `6fc4c0e673db12d48cb5ab321a5013056f7bacca`
- GitHub Actions run #300 (`47124185310`) passed all 30 validation steps; main push run #301 (`47124301257`) passed all 30 steps.
- Render deployment: `dep-dc8ni8cs728c738eqptg` — `live`.

- Party member records now include an accurate `online` flag derived from active authenticated WebSocket connections.
- A user's first active socket publishes party presence; additional tabs do not create duplicate online transitions.
- A user's last socket closing publishes the offline transition; closing one of multiple tabs does not mark the user offline.
- Offline friends are shown as offline and disabled in the party game-invite selector.
- Added `scripts/test-party-presence.js` for online/offline derivation, broadcast payload, first-connect/last-disconnect behavior, and offline invite filtering.

### Stage 63 — Deterministic Party Host Recovery

Merged into `main`, full CI-validated, and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/50
- Main merge commit: `4cf4be2fcd24cfc6f7b5dd592785a9968fce0de1`
- GitHub Actions PR run #313 (`47125207197`) passed all 31 validation steps; main push run #314 (`47125296104`) passed all 31 steps.
- Render deployment: `dep-dc8nkn8m7kps73fvo1pg` — `live`.

- If the original game host remains online, clients continue requesting a replacement peer connection from that host.
- If the original host is offline, all connected party clients select the same successor deterministically from the server-ordered list of online party members.
- The elected client promotes its already-synchronized local world snapshot to host authority while preserving the shared session, player identity, and latest snapshot revision.
- Other guests request new WebRTC offers from the elected successor and reconnect through the existing signaling flow.
- This is best-effort client-side migration based on the latest replicated snapshot; it cannot recover unsynchronized changes after abrupt host loss, guarantee recovery if no party member remains online, or coordinate multiple simultaneous tabs under the same account. Those conditions remain explicit limitations.
- Added `scripts/test-party-host-migration.js` for live-host preference, deterministic election, snapshot-preserving promotion, and follower reconnection.

### Stage 64 — PostgreSQL-Backed Backend Integration Tests

Merged into `main`, full CI-validated, and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/51
- Main merge commit: `d27a9d5ab8de61f8368f618ac3c165c7240b6c58`
- GitHub Actions PR run #323 (`47126130607`) passed both the 31-step game validation job and PostgreSQL integration job; main push run #324 (`47126317635`) passed both jobs.
- Render deployment: `dep-dc8nn7dg1s2s73eec210` — `live`.

- Added a dedicated GitHub Actions job with an ephemeral PostgreSQL 16 service container.
- The job installs the actual backend dependencies, starts the real Express/WebSocket server, and exercises real PostgreSQL-backed account registration/login/logout, case-insensitive username uniqueness, versioned cloud saves and stale-write rejection, friend requests/acceptance, party create/join/leave, authenticated signaling, and online/offline presence across WebSocket connect/disconnect.
- The test uses an isolated CI database only; it does not connect to or modify the production Render database.
- Added `scripts/test-postgres-integration.js`; the existing static/contract suites remain intact.

### Stage 65 — Accessible Account Password Visibility Controls

Merged into `main`, validated by GitHub Actions, and confirmed Live on Render. This stage closes the account-form presentation gap without changing authentication APIs, password storage, account records, or session behavior.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/53
- Main merge commit: `1b6d5d3cd51b9f03a8f6c3f2c8fc5c7ac648680c`
- GitHub Actions PR run #345 and main push run #349 both passed the game validation and PostgreSQL integration jobs.
- Render deployment: `dep-dc8nsqsipgvc73cakfrg` — `live`.

- Replaced the text-only Show/Hide password control with inline eye and eye-off SVG icons.
- Added accessible dynamic labels, a title, and `aria-pressed` state for assistive technology.
- Toggling visibility synchronizes the password and confirmation inputs; the confirmation field inherits the current visibility state when account-creation mode is opened.
- Added `scripts/test-password-visibility.js` and registered it in the main CI workflow.
- No account data or password values are persisted or transmitted by the visibility control; existing authentication submission behavior is unchanged.

## Remaining stage roadmap

- **Stages 37–65 — COMPLETE.** Weapon unlocks, modifications, Garage, deployment map, deployment restoration, physical exit restrictions, first-person movement, spherical terrain/chunk persistence, wildlife ecosystems, vehicle physics/persistence, biome-aware POIs, biological research, solar-system travel, and AI civilization/warfare systems are merged into `main`, validated, and deployed. See the individual stage records above for exact commits and validation details.
- **Stages 52–65 — COMPLETE.** Planetary day/night lighting, wildlife reproduction and juvenile growth, continuous zoom-to-first-person entry with discovered-waystone start preferences, standalone HTML copy/download, spherical rivers/lakes, field salvage recovery, integrated vehicle/exploration/biology research, weather gameplay effects, and the 28-point acceptance/handoff package are merged and CI-validated. The Stage 64 deployment `dep-dc8nn7dg1s2s73eec210` is `live`. See the individual stage records above.
- **Stage 51 — Final Integration — COMPLETE.** The backend connection error-boundary repair and cross-system CI contracts are merged and validated. See the Stage 51 record above. Physical browser/iPad/Xbox testing remains an explicit limitation.

## Detailed gameplay requirements to preserve and finish

### Camera, planets, and travel
The intended camera has three smoothly connected scales: full solar system, normal spherical planet view, and first-person planetary exploration. The normal planet view must not auto-spin. Zooming very close enters first person directly only after the Pioneer has arrived and docked at that solid planet. The equipment loadout remains optional and separately accessible from planetary view. Zooming far out from planet view reveals the whole solar system. The player must physically travel by spaceship; selecting a planet is not arrival.

### Exploration preparation and equipment
The optional equipment loadout must show Main Weapons, Pistols, modifications, Garage, Research Point balance, and selected equipment. It must not require a separate Deploy action to enter first-person exploration. Any optional deployment-map confirmation remains a separate map interaction, not an exploration gate. Weapons must have meaningful stats, prices, research status, and actual gameplay behavior. Use existing Research Points; do not invent a new currency.

### Vehicles
Maintain four distinct vehicle types:
- Six-wheel rugged rover with six visible wheels, suspension, cockpit, lights, storage, steering and rough-terrain behavior.
- Fast four-wheel buggy with open frame/roll cage, responsive handling and lower durability.
- Heavy armored exploration vehicle with reinforced body, slower movement and higher durability.
- Hover vehicle with lift/thruster components and genuine hovering movement, not wheeled behavior.
All must have real movement, collision, entry/exit, headlights, sounds, damage, storage, and saved position/health/cargo/parked state.

### Map, fog, waystones, and return
The deployment and exploration maps must show only discovered/visible places. Do not reveal hidden waystones, buildings, landmarks, or POIs. First exploration should begin at a recognizable City Center, not empty random terrain. Returning players should restore their last saved position by default. After deployment, the player must physically travel to a valid return point and complete a nearby hold-to-interact action; no remote exit, instant menu exit, or zoom escape. Save discoveries, player position, world changes, and vehicle state before returning to orbit.

### Wildlife and biology
The scanner must target animals only. Species must differ in anatomy and silhouette, not just recolor. Include believable idle, movement, feeding, sleeping, hunting, fleeing, attacking, damage, death, and corpse behavior. Predators and prey should form basic food chains. Scanning records discovery but does not itself complete research. Biological research requires defeating an animal, approaching remains, and physically collecting a sample; then complete the research entry and award Research Points. Prevent repeated full rewards for the same species.

### Accounts, saves, and multiplayer
Preserve secure password hashing, login/create-account validation, unique usernames, sessions, profiles, cloud/local saves, friends, parties, and signaling. Password inputs should use an actual eye-shaped reveal/hide control. Preserve existing accounts and saves. AI warfare remains exclusive to Solo Play Against AI.

### Quality bar
Use polished, consistent sci-fi styling, readable typography, responsive panels, clear locked/selected/affordable states, transitions and animations. Support iPad Safari, desktop, keyboard/mouse, touchscreen, and Xbox controls. No fake buttons, placeholders, unfinished functions, or TODOs in a stage declared complete.

## Stage 66 — Planetary atmosphere and day/night visual integration

**Merged into `main` via PR #55:** https://github.com/LilLeeFR/planetary-dominion/pull/55

- Added biome-specific atmospheric profiles for forest, grassland, agriculture, frozen, desert, volcanic, ocean, rocky, and mineral planets.
- Sky color, atmospheric haze/fog, ambient illumination, and sunlight now blend from the saved planetary day/night state and current weather.
- Dense weather reduces atmospheric visibility; weather tint affects both sky and fog while retaining the existing weather particle presentation and gameplay modifiers.
- Electrical-storm/blizzard flashes are layered over the baseline solar intensity rather than directly overwriting it.
- Changing planet biome refreshes the atmosphere even when the new planet has the same weather label.
- Added deterministic coverage in `scripts/test-atmosphere-visuals.js`, updated the day/night regression for the shared atmosphere model, and registered the new test in CI.
- Save schema, planetary simulation tick, weather gameplay modifiers, and existing rendering scenes remain unchanged.
- Physical desktop/iPad visual review remains outstanding; automated state tests do not replace it.

## Stage 67 — PostgreSQL-coordinated multiplayer host election

**Merged into `main` via PR #60:** https://github.com/LilLeeFR/planetary-dominion/pull/60

- Added `party_host_claims`, keyed by party code and game session, with a 12-second expiry.
- Authenticated signaling clients request an election through the existing party WebSocket.
- The server serializes claims by locking the party row, retains the original host as target while online, and otherwise selects the earliest online party member.
- Only one WebSocket connection can receive the claim for a session; separate tabs under the same account cannot both promote themselves.
- Clients require the server grant before host promotion; followers use the existing WebRTC reconnect-offer path.
- PostgreSQL integration test opens two simultaneous sockets for the same guest account and asserts exactly one claim is granted.
- Updated the Stage 63 host migration test and Stage 51 backend contract test.
- CI PR run #386 (`47134923838`) passed both complete game validation and PostgreSQL 16 integration.
- This is coordinated election within the current Render signaling process, not server-authoritative simulation. If no eligible party member remains online, no successor can be elected; unsynchronized host changes may still be lost. Real two-device recovery remains outstanding.

## Stage 68 — Desktop browser and touch-emulated smoke coverage

Implemented on `stage-68-browser-smoke-validation`; awaiting CI verification, merge, and Render deployment confirmation.

- Fixed `controlsPanel(page)` so opening the Controls Center closes the main-menu overlay before displaying the guide. This fixes an actual UI layering issue found during the expanded audit.
- Added `scripts/test-browser-smoke.js` using Playwright Chromium.
- Added CI steps to install Playwright/Chromium and run the real server-served application against the isolated PostgreSQL 16 CI service.
- Browser checks cover password reveal/hide, account confirmation visibility, Touchscreen/Xbox/Computer guide navigation, WebGL startup, solar-system labels, HUD/action bar, Solo Play Against AI startup, touch emulation, and viewport overflow.
- These are automated Chromium checks, not physical iPad Safari, physical Xbox controller, or human visual playthroughs.

## Stage 69 — Species-specific wildlife anatomy and animation detail

Merged to main as 0b23543de981e2d8b0afcc31da9770cd9697764c; CI run #471 (47143154392) passed both validation and PostgreSQL/browser integration; main run #472 (47143444836) also passed both jobs; Render deployment dep-dc8ovkm7bikc73b95o60 confirmed Live.

- Added `fpWildlifeVisualProfile(sp)` for deterministic per-species silhouette and body/head proportions across all 42 catalog species.
- Expanded the procedural creature model with eye sockets/pupils/highlights, snout, role-appropriate fangs/incisors/beaks, mouth and animated jaw, species markings, dorsal crests, armor plates, horns, role-specific feet/claws/hooves, antennae, aquatic gills/fins, and more developed flying membranes/spars/tips.
- Extended `fpWildlifeAnimate` for jaw, antennae, dorsal details, fins, wings, legs, body, head, and tail motion; flying creatures now use smooth takeoff/landing altitude transitions and wing beats tied to flight state.
- Fixed a spherical-world placement/orientation gap: living creatures align to the local globe tangent frame, and corpse meshes now use spherical surface coordinates, heading, and a spherical fall animation. Previously, remains used flat x/y/z placement and could appear detached from the globe.
- Corrected the in-game Field Guide's stale limitations text: hydrology, biome-aware atmosphere, weather/day-night, and solo AI planetary capture are already implemented; Pioneer travel remains route/timer based, not manual free-flight.
- Added `scripts/test-wildlife-anatomy.js` and CI registration. Pre-CI source checks confirm inline JavaScript syntax, test syntax, all 42 profiles, five silhouette classes, 19 body proportion variants, no aquatic gills assigned to flying species, smooth flight transition calculations, spherical corpse/orientation integration, and construction of all 42 species models using a lightweight Three.js test double. Full automated validation is still required in CI.
- Human visual review remains outstanding; the source-level anatomy test cannot certify final visual quality or iPad performance.

## Stage 70 — Visible first-person player avatar

Merged into `main` via PR #63: `0b23543de981e2d8b0afcc31da9770cd9697764c`.

- PR CI run #471 (`47143154392`) and main run #472 (`47143444836`) passed full validation and PostgreSQL/browser integration.
- Render deployment `dep-dc8ovkm7bikc73b95o60` was confirmed Live before the subsequent release.
- Added a physical animated exploration suit avatar with torso/chest armor, collar, backpack, shoulder pads, articulated arms, gloves/fingers, legs, and boots. The camera is the avatar's head.
- Avatar position, heading, jump height, walking/running gait, and vehicle/exit visibility are synchronized to the player.
- Browser testing caught unsupported `T.CapsuleGeometry` usage in the Pioneer, avatar torso, and crashed-ship POI; these were replaced with supported cylinder/sphere composites.
- Added `scripts/test-player-avatar.js`, browser first-person checks, duplicate-rig cleanup coverage, and standalone HTML parity.

## Stage 71 — Building construction and City Center/exit routing

### Building construction — merged and deployed

- PR #64 merged as `20198ec5452083febe05117744f3fb7f91047cd9`.
- PR CI run #506 (`47145028427`) and main run #507 (`47145300869`) passed full game validation and PostgreSQL/browser integration.
- Render deployment `dep-dc8p405g1s2s73egva30` confirmed Live.
- New buildings receive a cyan holographic scaffold, support pylons, rotating assembly frame, and moving construction drone. The structure scales to final size over 2.4 seconds.
- Existing saved buildings do not replay the effect; animation pauses with the simulation and stale effects are cleaned up on world switches.
- Added `scripts/test-building-construction.js` and CI registration.

### City Center and exploration exit routing — merged and deployed

- Added a biome-accented City Center plaza with central beacon, three exterior service structures, lighting, segmented walkway, and a separate Pioneer landing pad.
- First-time exploration starts at the City Center. On later visits, saved coordinates are the default; explicitly selected City Center or discovered waystone overrides them.
- Random terrain decoration, caches, waystones, and wildlife avoid the plaza.
- City Center is a physical approved return building with no interior; returning still requires proximity and the existing hold-to-interact action.
- Both maps retain discovered pins after terrain chunks unload and route to the nearest discovered approved building/mine, landed Pioneer, or discovered waystone. Undiscovered locations remain hidden.
- Added `scripts/test-arrival-city-center.js`, CI registration, and updated continuous-entry/deployment-map tests. PR #67 merged as `905f067844acf55a0a2471d3c55f1e3901c03673`; main CI run #571 (`47148217363`) passed validation and PostgreSQL/browser integration. Render deployment `dep-dc8papm8bjmc73ddgapg` succeeded.

## Stage 72 — Biological gallery detail and full requirement traceability

Merged into `main` via PR #65: `9549852ba48fe649b34806b1c51c97e516bf17ae`.

- Added an accessible species silhouette and role-aware behavior summary to each biological research gallery entry.
- Added `MASTER_PROMPT_REQUIREMENT_TRACEABILITY.md`, mapping all 30 sections of the master prompt to code and regression checks.
- Added `scripts/test-master-prompt-traceability.js` and CI registration; updated wildlife anatomy tests for gallery behavior/appearance.
- PR CI run #537 (`47146195201`) passed full validation and PostgreSQL/browser integration.
- Render deployment `dep-dc8p70jtqb8s73ccngb0` confirmed Live; current main also includes the subsequent Stage 71 City Center release.


## Stage 73 — Visible orbital stations and planetary defense turrets

- Added detailed orbital station models with hub, rings, docking modules, solar panels, antenna, and lights; added planetary defense turrets with base, pedestal, rotating weapon head, barrels, and optics.
- Player and AI station/defense levels drive physical structures. Station orbit and turret tracking pause when the simulation pauses.
- Physical warfare visuals are limited to Solo Play Against AI; no such structures are added to multiplayer or standard modes. Rendering caps: three stations and four turrets per planet.
- Added `scripts/test-warfare-visuals.js`, registered it in CI, and expanded Playwright to create and animate real Three.js station/turret models in Solo Play Against AI.
- PR #70 merged as `ec62fbb2cec3ac277681fbace750efa43afb523a`. PR CI run #592 (`47157689551`) and main CI run #601 (`47158882967`) both passed full validation and PostgreSQL/browser integration. Render deployment `dep-dc8q3ve417fc73a42an0` confirmed Live.
- This stage does not add real-time 3D tactical fleet battles; battles, retreat, blockade, and invasions remain strategic simulations.


## Stage 74 — Replayable 3D tactical space battles

**Merged into `main` via PR #71:** `55e2ffdbe7788571272deb1998febd76452afb5f`.

- PR CI run #614 (`47159933811`) and main CI run #615 (`47160341665`) both passed full game validation and PostgreSQL/browser integration.
- Render deployment `dep-dc8q7g4ipgvc739jtdgg` confirmed Live.
- Added a 3D tactical replay for active and recent Solo Play Against AI engagements using the existing Three.js renderer.
- Five ship classes have distinct hull/wing/bridge/engine/weapon models; line, wedge, and screen formations use separate layouts.
- Battles display moving energy projectiles, impacts, destruction effects, winner/status, and actual recorded casualties. Retreat records player-side losses.
- Replay history is retained for ten minutes and bounded to the latest 12 engagements. Closing the viewer disposes its scene and restores the normal HUD; Escape also closes it.
- The strategic simulation continues while the tactical view renders. Multiplayer and standard modes cannot open the viewer.
- Added `scripts/test-tactical-space-battles.js` and Playwright coverage in `scripts/test-browser-smoke.js`.
- The battle outcome remains strategic; the 3D replay is not direct ship piloting or physics-based tactical combat.

## Instructions for the next ChatGPT conversation

Current verified main release: Stage 75 travelling Pioneer camera follow.

- Stage 75 code merge commit: `ea3ddd6235802699a77d0f7b22dce89fb5f801f4` (PR #72).
- Stage 75 PR CI run #629 (`47162755460`) passed full game validation and PostgreSQL/browser integration.
- Stage 75 main-branch code CI run #630 (`47163144705`) passed both jobs.
- Main-branch code CI run #630 (`47163144705`) passed; latest main validation run #637 (`47163942659`) also passed both validation and PostgreSQL/browser integration.
- The current main release, including Stage 75, is confirmed Live on the existing Render service.
- Existing live game: https://planetary-dominion.onrender.com
- Existing repository: https://github.com/LilLeeFR/planetary-dominion
- Full project ZIP: https://github.com/LilLeeFR/planetary-dominion/archive/refs/heads/main.zip
- Main HTML file: https://raw.githubusercontent.com/LilLeeFR/planetary-dominion/main/index.html
- Acceptance matrix: https://github.com/LilLeeFR/planetary-dominion/blob/main/MASTER_PROMPT_ACCEPTANCE.md
- Requirement traceability: https://github.com/LilLeeFR/planetary-dominion/blob/main/MASTER_PROMPT_REQUIREMENT_TRACEABILITY.md

Stages 34–75 are merged, automated-tested to their recorded scope, and deployed. Stage 75 adds live camera tracking of the Pioneer while it travels along the solar-system route. The Stage 74 tactical replay remains a visualization of strategic battle outcomes, not direct ship piloting or physics-driven tactical combat. Real-device visual review and the external tests in the acceptance matrix remain outstanding. Stages 1–33 are not individually documented in this handoff; inspect source and historical records rather than guessing their stage-by-stage status. Stage 57 includes two merged packages: Field Salvage Resource Recovery (PR #42) and Integrated Vehicle/Exploration/Biology Research (PR #43).

Before any further work, inspect the actual current main HEAD, latest GitHub Actions checks, and latest Render deployment. The commit and deployment IDs above are the latest verified main baseline; always verify the latest status before making a release claim.

Preserve the existing account/security, cloud/local saves, multiplayer/friends/parties/signaling, solar-system/Pioneer travel, colonies/economy/research, weapons/modifications, vehicles, deployment/exploration, spherical terrain/chunks, maps/fog, wildlife/biology, POIs/waystones, day/night/weather, standalone HTML delivery, and solo-only AI warfare systems.

When the user gives the exact command START CODING, audit the entire current game against their latest master development prompt and continue all remaining work packages without stopping after each stage or waiting for repeated CONTINUE messages. Make targeted changes on separate branches, run the full project checks, review diffs, merge only complete work, verify Render Live, and keep this handoff, acceptance matrix, and full-project ZIP current. Never claim a feature or stage is complete if it is partial.

Do not claim physical browser, iPad Safari, Xbox controller, live PostgreSQL, or two-device multiplayer testing unless those tests were actually performed. Automated contract tests do not replace live database or real-device testing.


## Stage 75 — Travelling Pioneer camera follow

- PR #72 merged to main as `ea3ddd6235802699a77d0f7b22dce89fb5f801f4`.
- PR workflow run #629 (`47162755460`) passed both full game validation and PostgreSQL/browser integration.
- Added a Follow traveling Pioneer action to the ship panel while in transit. The solar-system camera follows the live ship marker along the route; zoom and orbit remain available. Manual pan and planet selection release follow, and follow automatically ends when transit ends.
- Playwright browser smoke coverage verifies the moving route marker, camera tracking, control visibility, stop-follow, and clean reset.
- Updated index.html.html to exactly match the complete index.html.
- Main-branch CI run #630 and latest main run #637 passed; the current Render release is confirmed Live.


## Development batch 2 — master-prompt stages 4–6 audit

**Audit result:** All three requirements were already implemented on the verified `main` baseline; no gameplay code rewrite was necessary.

- **Stage 4 — Planetary waystones:** The existing terrain chunk builder creates biome-surface waystones with a distinctive multi-part physical model and stable planet/chunk IDs. Nearby physical discovery records the waystone in the planet's saved `discoveredWaystones` collection, records its map location, saves exploration state, and redraws the map. Only discovered waystones are eligible for later starting-location selection; saved last position remains the default unless a discovered waystone or City Center is explicitly selected.
- **Stage 5 — Procedural spherical terrain:** The existing surface uses deterministic terrain chunks and spherical coordinate normalization. Longitude seams wrap, pole crossings preserve physical direction and tangent movement, chunk decorations use stable seeds, chunk landmark state persists across unload/revisit, overlapping chunk landmarks are deduplicated, and spherical hydrology supplies rivers, lakes, frozen water, and dry channels.
- **Stage 6 — Planetary points of interest:** Existing biome-specific catalogs create distinct monuments, ruins, research outposts, crashed craft, geological formations, and supply caches. POI discovery is gated by explored map cells; POI map records retain category/biome/description/claimed state. Searchable containers award category-specific existing resources, persist their claimed state, and reject repeat rewards. The POI catalog is attached to the surface chunk system rather than exposed as named orbital markers.

**Verification evidence on current main HEAD `cd764430df10ad9e4f35706cee66cb304905a4c3`:**
- GitHub Actions main run #639 (`47164370788`) completed successfully. Both `validate` and `backend-integration` jobs passed.
- The passing validation job included the spherical terrain/pole/chunk persistence test, deployment map filtering, physical exploration exit restrictions, POI discovery/reward test, City Center/map-routing test, spherical hydrology test, and continuous exploration-entry/waystone-start test.
- The passing integration job included PostgreSQL account/save/friends/party tests and desktop plus touch-emulated Playwright browser smoke tests.
- Existing Render service baseline was confirmed Live at `dep-dc8qhaqths7c73e6lsfg` before this documentation update.

**Limitations:** These automated tests do not replace human visual review of waystone/POI art, full-circumference play on real hardware, physical iPad Safari performance testing, or physical Xbox controller testing. No new runtime behavior was introduced in this batch because the audited implementation already met the recorded automated acceptance scope.


## Development batch 3 — master-prompt stages 7–9 audit

**Audit result:** The three requirements were already implemented on the verified main baseline; no duplicate gameplay rewrite or save migration was necessary.

- **Stage 7 — Planetary animal scanner:** The scanner targets active, living animal entities only. It excludes dead or unloaded creatures and non-animal objects. Species identification and individual scan records connect to the biological research and mission systems. The biological research regression suite verifies animal-only targeting and exact-individual scan gating.
- **Stage 8 — Wildlife and ecosystems:** Existing multi-biome fauna catalog and ecosystem systems include species-specific procedural models, role-based anatomy and animation, spherical-world alignment, hunting/predation, feeding, fleeing, resting, social/behavior states, population changes, reproduction, juveniles, and persisted wildlife across streamed terrain chunks. Automated tests cover the species catalog, deterministic anatomy profiles, creature construction, behavior summaries, flight transitions, spherical corpse placement, ecosystem persistence, chunk restore, and reproduction.
- **Stage 9 — Biological research and gallery:** Existing flow requires scanning the exact living individual before defeat, then physically approaching its valid, unexpired remains to collect a sample. Research records and gallery entries persist, species rewards are one-time, duplicate or mismatched samples are rejected, and gallery progress is global across planets. Gallery entries include appearance, description, planet, biome, diet, size, research/sample state, and behavior descriptions; undiscovered species remain hidden.

**Verification evidence on main HEAD `80e3e70c5fe28d2da542e4bfd6b90d7e9f5c6c32`:**
- GitHub Actions push run #640 (`47166259913`) completed successfully; both `validate` and `backend-integration` jobs passed.
- The validation workflow explicitly runs `scripts/test-biological-research.js`, `scripts/test-wildlife-ecosystem.js`, `scripts/test-wildlife-anatomy.js`, and `scripts/test-wildlife-reproduction.js`, along with the master-prompt acceptance and traceability checks.
- Render service `planetary-dominion` is configured for automatic deployment from `main`. Deployment `dep-dc8qlvkipgvc739ko720` for this HEAD is confirmed `live` at `https://planetary-dominion.onrender.com`.

**Limitations:** Procedural creature models and gallery presentation still require human visual review in a desktop browser and on physical iPad Safari. Automated model-construction tests do not certify final art quality. Physical Xbox controller testing and real-device iPad performance testing remain outstanding. No real-device manual playthrough was claimed in this audit.


## Development batch 4 — acceptance requirements 10–12 audit

**Audit result:** All three requirements were already implemented on the verified `main` baseline. No duplicate runtime rewrite or save-format change was necessary.

- **Requirement 10 — Animal-only biological research missions:** Existing mission catalog is limited to discovery/scanning, physical sample collection, research completion, rare species, and global gallery completion. Scan missions remain planet-specific while sample objectives are unique per species globally; legacy claimed mission rewards migrate without duplicate payouts. The biological research regression test verifies objective counts, global species uniqueness, progress, legacy claim migration, and exactly-once reward behavior. No rescue or unrelated mission category was introduced.
- **Requirement 11 — Planetary vehicles:** The existing Garage supports rover, buggy, armored transport, and hovercraft unlock/selection and deployment. Vehicle physics include rate-limited acceleration, braking/reversing, coasting drag, speed/grip-based steering, terrain-grade sampling, water traction, collision damage, suspension/hover behavior, lights, repair costs, cargo/storage limits, odometer/engine state, and persistent parked/deployed vehicle records. Garage tests cover affordability, purchase cancellation/rechecks, exact deductions, duplicate prevention, selection, and legacy-save migration; vehicle physics tests cover normalization, bounded cargo, damage/repair, controls, collision and persistence contracts.
- **Requirement 12 — Planetary minimap/full map and fog of war:** Existing planetary maps retain discovered locations through chunk unload/revisit and filter out undiscovered or unapproved destinations. Return routing selects valid discovered physical points (approved buildings/mines, landed Pioneer, and discovered waystones) rather than hidden locations. The deployment-map test covers destination catalog validity, hidden/approval filtering, safe spawn offsets, map opening without deploying, explicit confirmation, controller focus, and destination handoff; the City Center/return-route and spherical terrain tests cover physical routing and persistent discoveries.

**Verification basis:** These are existing regression suites in the main validation workflow: `scripts/test-biological-research.js`, `scripts/test-vehicle-garage.js`, `scripts/test-vehicle-physics.js`, `scripts/test-deployment-map.js`, `scripts/test-arrival-city-center.js`, and the master-prompt acceptance/traceability tests. The most recent previously confirmed complete CI run was #640 on commit `80e3e70c5fe28d2da542e4bfd6b90d7e9f5c6c32`, with both validation and backend-integration jobs passing. The batch 3 documentation commit's run #641 was still in progress at the last recorded check; recheck current main CI and Render status before making any new release claim.

**Limitations:** No physical Xbox controller, physical iPad Safari, or hands-on vehicle feel/visual test is claimed. Automated tests establish code contracts and persistence behavior, not real-device handling quality. No gameplay code was changed in this audit because the existing implementation and regression coverage already satisfy these requirements.


## Development batch 5 — master-prompt requirements 13–15 audit

**Audit baseline:** `6fa6ba36b1cc9d546f17d3096abc3128bb0dbeed` (main).

**Audit result:** All three requirements are present in the existing game implementation. No duplicate gameplay rewrite or save migration was needed.

- **Requirement 13 — Equipment menu and simulation pause rules:** The existing equipment/loadout menu uses the `equipmentPauseActive` flag and `equipmentSimulationPaused()` guard. The pause is permitted only when `S.gameMode === "solo"` and there is no multiplayer role (`!MP.role`), preventing one player's menu from pausing shared multiplayer simulation. The master-prompt acceptance regression checks this guard and the main validation suite parses the complete inline scripts.
- **Requirement 14 — Exploration equipment upgrades:** The saved `EXPLORATION_UPGRADES` catalog includes movement, jump, scanner, vehicle speed, vehicle armor, life support, environmental protection, radiation shielding, and Field Salvage Reclaimer. The purchase path checks research-point affordability, enforces per-upgrade caps, deducts costs, saves levels, refreshes the UI, and applies effects in gameplay. The Field Salvage regression covers reward scaling, level caps, invalid inputs, purchase persistence, and duplicate-claim protection; integrated research tests cover the exploration-upgrade research branch.
- **Requirement 15 — Personal weapons:** The personal armory is separate from ship weapons and includes a weapon catalog, compatible modifications, stats, per-weapon heat/cooling, visible projectile meshes, travel, creature collision, impact effects, and damage. The validation suite checks the 13-weapon catalog, modification compatibility, firing/armory integration, and modification effects on accuracy/recoil. The master-prompt acceptance test checks the projectile update path and projectile collection integration. Human firing/impact presentation and balance review remain outstanding.

**Verification evidence:**
- GitHub Actions push run #642 (`47167179989`) on the audited baseline completed successfully: `validate` and `backend-integration` both passed.
- Relevant registered checks include `scripts/test-master-prompt-acceptance.js`, `scripts/test-resource-recovery-upgrades.js`, `scripts/test-integrated-research.js`, and `scripts/validate-game.js`.
- Render service `planetary-dominion` is configured for automatic deployment from `main`. Deployment `dep-dc8qo98jo6nc73fen8hg` for baseline commit `6fa6ba36b1cc9d546f17d3096abc3128bb0dbeed` is confirmed `live` at https://planetary-dominion.onrender.com.

**Limitations:** No physical Xbox controller, physical iPad Safari, or human visual firing/impact playtest is claimed. Automated source-contract and regression tests do not certify visual polish, balance, or real-device input feel. No runtime code was changed in this audit because the existing systems and available tests already cover the requirements; this commit records the verified audit in the handoff.


## Development batch 6 — master-prompt requirements 16–18 audit

**Audit baseline:** `ea922ecf14561ad1b817180d360a294102dae436` (main).

**Audit result:** Requirements 16–18 are present in the existing game. The batch was audited against the master-prompt traceability checklist and source, with no duplicate gameplay rewrite required.

- **Requirement 16 — Personal energy weapons:** The personal armory is separate from spaceship weapons. The 13-weapon catalog supports primary/automatic and sidearm/pistol slots, research gating, heat and cooling, and infinite-ammunition behavior. `firePlanetWeapon()` creates visible projectile objects; `fpProjectileTick()` advances them through the scene, checks collisions with living creatures, and applies impact/damage handling. `armoryTick()` updates cooling and recoil. Distinct models, recoil, charging/cooling, impact effects, and audio are coded; visual/animation quality needs human play review.
- **Requirement 17 — Exploration progression:** The traceability checklist records species discovery, completed biological research, research points, waystones, landmarks, explored-map data, and progression saves as connected. Supporting regression coverage includes continuous exploration entry/waystone preference, biological research records and mission completion, exactly-once sample/mission rewards, and the broader master-prompt acceptance audit. No underground caves or unrelated rescue-mission categories are added, as explicitly excluded by the scope.
- **Requirement 18 — Research tree:** The existing technology tree has branching categories for engines, ship weapons, personal armory, buildings, colonization, production, defenses, civilization, shared systems, specialization, vehicles, exploration equipment, and biological research. `rpan()` applies specialization path gates, prerequisite checks, level caps, research costs, and start/stop controls. Research consumes the matching science or military pool; the UI records completed levels with the civilization. Integrated research tests exercise prerequisite relationships, research-level clamping, and actual gameplay effects for vehicle speed/handling, scanner range/speed, exosuit movement, biological sample rewards, and adaptive ecology. Long-run balance and pacing remain subject to extended playtesting.

**Verification evidence:**
- The previous batch 5 documentation commit `ea922ecf14561ad1b817180d360a294102dae436` completed GitHub Actions run #643 (`47167581990`): both `validate` and `backend-integration` jobs passed.
- Render deployment `dep-dc8qp98jo6nc73fephl0` for that baseline is confirmed `live`.
- Relevant existing checks include `scripts/test-integrated-research.js`, `scripts/test-biological-research.js`, `scripts/test-continuous-exploration-entry.js`, `scripts/test-master-prompt-acceptance.js`, `scripts/test-master-prompt-traceability.js`, and `scripts/validate-game.js`; the traceability test enforces all 30 master-prompt sections and explicit status classifications.

**Limitations:** Human visual review of weapon models/projectile impacts and extended technology-balance playtesting remain outstanding. Physical iPad Safari and Xbox controller testing remain unverified. Automated regression tests do not certify real-device input feel or visual polish. No runtime code changed in this audit because the inspected implementation and current regression coverage already represent these requirements; this commit records the audit in the handoff.


## Development batch 7 — master-prompt requirements 19–21 audit

**Scope:** Requirement 19 (planetary buildings and mining), Requirement 20 (AI civilizations and empires), Requirement 21 (space and planetary warfare).

### Requirement 19 — Planetary buildings and mining
- Existing colony building catalog and construction placement remain integrated with the existing planet scene and saved colony state.
- Resource extraction is tied to a specific finite planetary deposit. Eligibility rejects unsupported resources, non-player-owned planets, gas giants, depleted deposits, duplicate extractors, and insufficient local construction materials.
- Mine models display their linked deposit, reserve, level, and production rate; mine upgrades increase extraction speed. Production stops when the linked deposit is depleted or missing, and output is capped by the remaining reserve.
- Legacy building/deposit links are migrated by matching nearby deposits when possible.
- Newly placed building models use a temporary holographic scaffold, animated drone, and scale-up sequence. The animation pauses when simulation delta is zero and is cleaned up on world changes.
- **Known limitation retained and disclosed:** the construction sequence is visual; buildings become functional immediately rather than waiting for a resource-consuming construction timer. This is already classified as [LIMIT] in the requirement traceability checklist.

### Requirement 20 — AI civilizations and empires
- Existing AI systems create three independent factions in Solo Play Against AI, with separate homeworlds, colony data, personality, leaders, economy, research, ships, fleets, diplomacy, expansion, and saved progression.
- Automated regression covers safe legacy-save repair, finite resource production, paid fleet commissioning, fuel-limited travel, solid-world colonization, diplomacy/rivalry, battle outcomes, invasions, blockades, and cleanup of invalid saved battles.
- AI faction initialization and simulation are disabled in standard mode and multiplayer; regression explicitly checks multiplayer host isolation.

### Requirement 21 — Space and planetary warfare
- Existing strategic warfare records fleet snapshots, formations, strategies, battle outcomes, ship losses, retreats, invasions, captures, and blockades.
- Physical orbital-station and planetary-defense-turret models are driven by saved player/AI levels, animate during live simulation, and pause with the simulation. Visual counts are capped for performance.
- The 3D tactical replay has distinct ship-class models and formations, visible projectiles/impacts, saved battle outcomes, replay cleanup, and does not pause the strategic simulation.
- **Known limitation retained and disclosed:** strategic battle resolution remains authoritative; the 3D replay visualizes recorded fleet snapshots and results. It is not direct ship piloting or physics-based tactical combat.
- All AI warfare remains restricted to Solo Play Against AI.

### Verification performed
- Inspected the current main source for mine eligibility, deposit linking/migration, finite-reserve extraction, mine upgrades, construction animation, AI initialization/economy/colonization/diplomacy, strategic battle resolution, physical station/turret models, and tactical replay.
- Reviewed scripts/test-building-construction.js, scripts/test-ai-civilizations.js, scripts/test-warfare-visuals.js, and scripts/test-tactical-space-battles.js.
- GitHub Actions run #644 (47167945205): the validate job completed successfully, including building-construction, warfare-visual, tactical-battle, AI civilization/warfare, full acceptance, and 30-section traceability checks. The backend-integration job was still running at the time of this audit; do not treat the full workflow as passed until that job completes.
- Existing deployed baseline before this documentation update: commit 04d250c9b170077c8bd059b315303db8181abff5, Render deployment dep-dc8qq5sipgvc739kvbhg — Live.
- No gameplay source changes were needed for this batch because the inspected systems already exist. This batch records the audit; it does not claim new gameplay features were added.
- Human visual review, physical iPad Safari/Xbox testing, and extended balance/playtesting remain outstanding as described in the traceability checklist.


## Development batch 8 — master-prompt requirements 22–24 audit

**Scope:** Requirement 22 (planetary environments), Requirement 23 (universal controls), Requirement 24 (dedicated controls menu).

### Requirement 22 — Planetary environments
- Existing deterministic planet environment profiles cover biome-specific temperature, pressure, atmosphere, oxygen, water, soil, radiation, habitability, and weather.
- The saved day/night cycle advances on the authoritative simulation tick and drives sun position, daylight, dawn/day/dusk/night state, and atmospheric lighting.
- Weather has biome-aware visual palettes, precipitation/particle effects, fog, wind, electrical/blizzard flashes, and gameplay modifiers for movement, vehicle traction, scanner range/time, suit exposure, and farming.
- Regression coverage includes `scripts/test-day-night.js`, `scripts/test-atmosphere-visuals.js`, and `scripts/test-weather-gameplay.js`.

### Requirement 23 — Universal controls
- Existing keyboard/mouse, touch pointer/virtual joystick, and standard Gamepad API input are wired across solar-system, planet, first-person, vehicle, and overlay contexts.
- Touch pointer release/cancel clears movement state; controller disconnect clears held movement/run/scan state.
- Input sensitivity and controller deadzone preferences are clamped and persisted locally.
- Existing `scripts/test-movement-controls.js` covers directional vectors, normalized diagonal movement, obstacle collision, jumping, and input-release safeguards. New `scripts/test-universal-controls.js` checks Gamepad API mapping, controller UI navigation, touch pointer lifecycle, persisted preferences, and device-guide mapping.
- Physical Xbox controller/console and iPad Safari verification remain blocked; automated emulation is not a substitute for those devices.

### Requirement 24 — Dedicated controls menu
- The controls center provides separate Touchscreen, Xbox Controller, and Computer pages, including context-specific solar-system, planet, first-person, vehicle, and Pioneer guidance.
- Corrected an actual documentation mismatch: Xbox B is blocked from leaving first-person exploration; holding X beside an eligible landed Pioneer or discovered waystone is the return action. The guide now matches `pollController()` behavior.
- Synchronized `index.html.html` with `index.html` so the standalone/downloadable HTML artifact contains the same corrected controls.
- Browser smoke tests verify that the controls center opens, the Xbox page renders, and the Computer page renders. The new universal-controls regression also checks all three guides and key mappings.

### Verification and delivery
- GitHub Actions run #650 (`47169806928`): the complete `validate` job passed, including the new universal-controls regression, HTML delivery consistency, planetary day/night, atmosphere/weather visuals, full acceptance matrix, and 30-section traceability validation.
- The `backend-integration` job had passed PostgreSQL account/save/friends/party/WebSocket integration and was still installing Playwright/Chromium for desktop and touch-emulated browser smoke tests when this handoff entry was written. Do not describe the full workflow as passed until that job finishes.
- Render deployment `dep-dc8quou7bikc73b5facg` for commit `660e357d58a7aab43a4c73d705da9d510af0f201` was confirmed **Live**.
- Source correction and regression coverage were committed to GitHub; the standalone HTML copy was verified byte-for-byte equal to the source HTML.
- Human visual review of environmental effects, physical iPad Safari and Xbox tests, and full manual playthrough remain outstanding.


## Stage 76 — Saves and multiplayer reliability

**Status: implementation committed and deployed Live. The dedicated heartbeat regression, full `validate` job, and PostgreSQL backend integration step passed. The desktop/touch-emulated Playwright smoke test remains in progress in GitHub Actions run #657 (`47171042728`).**

The existing account, cloud-save, friends, party, signaling, reconnect, presence, and database-coordinated host-election systems were audited. Their existing PostgreSQL integration and focused regression suites were retained.

### Reliability improvement

- Added a server-side WebSocket heartbeat every 30 seconds.
- Each connection is marked as awaiting a pong before a ping is sent. A connection that failed to answer the preceding heartbeat is terminated on the next sweep.
- Ping exceptions also terminate the affected socket.
- The existing socket close handler removes the connection and publishes offline presence when the terminated socket was the user's last connection. This prevents silently dead sockets from indefinitely appearing online or being selected as live host-recovery candidates.
- The heartbeat timer is unreferenced and cleared when the HTTP server closes.

### New regression coverage

- Added `scripts/test-websocket-heartbeat.js`.
- Covers pong acknowledgement, stale connection termination, ping failure cleanup, periodic heartbeat scheduling, and timer lifecycle.
- Added the test to `.github/workflows/validate-game.yml`.

### GitHub commits

- `edd10bede4ff1a0a214f9f819d70591a56284bd8` — add heartbeat regression test.
- `4e763f278349507d697d0d9232f5514a79672c66` — implement heartbeat and stale connection cleanup.
- `18c4c4af079945b674a398529a20d9494f967fe4` — run heartbeat test in CI.
- `65c6ad105f4bc9b9f08bbf6c89ce67469a4551d8` — update requirement traceability.
- `995e95e7c826203387977e1690c4088df4f9287d` — update acceptance report.

Render deployment `dep-dc8r1lauplac73csp21g` for the documented main commit was confirmed **Live**. GitHub Actions run #657 (`47171042728`) has passed the full `validate` job and PostgreSQL backend integration; its separate Playwright desktop/touch browser smoke step was still installing Chromium at the time of this handoff update.

### Remaining external validation

- Real two-device host disconnect/reconnect and gameplay continuity.
- Production PostgreSQL/account/cloud-save round trip.
- Physical iPad Safari and Xbox controller tests remain separate project sign-off blockers.


## Stage 77 — Requirement 26: performance and optimization

**Status: implementation and regression coverage committed; CI and Render verification pending.**

### Issue identified and corrected
- The main animation loop previously continued scheduling requestAnimationFrame callbacks while the browser document was hidden. Rendering and simulation were skipped, but the callback chain still woke repeatedly in the background.
- Added a guarded scheduler that tracks the pending animation-frame ID and prevents duplicate scheduling.
- When the document becomes hidden, the game cancels its pending frame and stops scheduling. Existing input clearing, first-person save, and local save behavior are retained.
- When the document becomes visible, the frame timestamp is reset and a single animation frame is scheduled. This avoids a large resumed frame delta and duplicate animation loops.

### Performance regression coverage
- Added `scripts/test-performance-optimization.js` and registered it in `.github/workflows/validate-game.yml`.
- The test checks adaptive pixel-ratio caps, reduced touch-device decoration instance budget, distance-based planetary LOD, disposal of replaced LOD geometry, scene cleanup disposal, throttled simulation/background updates, and hidden-tab animation suspension/resume.
- Existing Playwright desktop and touch-emulated smoke tests remain in the backend integration workflow.

### Hardware validation still required
- Physical iPad Safari memory use, frame-time, thermal behavior, and long-session profiling have not been measured.
- A touch-emulated browser test is not equivalent to real iPad hardware testing.
- Physical Xbox and other previously listed project sign-off blockers remain.

### Commits
- `2fbffe4dd8477b82f13bd1526a8d40a18fc8cc7f` — pause the game animation loop while the tab is hidden.
- `38b243e5025f207909548bfd3d0358da0591c115` — synchronize the standalone HTML copy.
- `6c55fff82f46f100b110b9c6fdff3ff540a0b8a8` — add performance regression tests.
- `a0b87900f63366134226129493182cf22a567c59` — run performance regressions in CI.
- `b76bd62ab1050ee5116bb7e2575ac2ba4763243c` — update requirement traceability.
- `cba110b44daa61479fb0fefebcbf08cfe9445418` — update acceptance report.

The next handoff update will record final CI and Render status after the current commit is verified.


## Stage 78 — Final bug audit and acceptance testing

**Scope:** Master-prompt Requirement 27, final acceptance testing and release-readiness audit.

### Audit and automated gate
- Added `scripts/test-final-acceptance-audit.js`.
- Registered it in `.github/workflows/validate-game.yml` after the 30-section traceability test.
- The gate checks:
  - `index.html` and downloadable `index.html.html` are byte-for-byte identical.
  - Every inline game script parses successfully.
  - Every Node test/validation script referenced by CI exists and is not duplicated.
  - Browser smoke, PostgreSQL integration, universal controls, WebSocket heartbeat, performance, acceptance, and traceability tests remain in the workflow.
  - All 30 original master-prompt sections have explicit status classifications.
  - Physical-device, human visual, two-device multiplayer, and production database blockers remain disclosed.
  - Node runtime, backend server, Render configuration, and handoff documentation are present.
- Clarified that the condensed acceptance matrix has 28 functional topics, while `MASTER_PROMPT_REQUIREMENT_TRACEABILITY.md` is the authoritative one-to-one checklist for all 30 numbered prompt sections.

### External acceptance still required
- Full human desktop playthrough and visual review.
- Physical iPad Safari testing, including touch, performance, memory and long-session behavior.
- Physical Xbox controller testing across gameplay and menus.
- Real two-device multiplayer disconnect/reconnect and host-recovery testing.
- Production PostgreSQL, account and cloud-save round-trip testing.

These external checks are not simulated or marked complete by the new automated gate.

### Verification
- GitHub Actions run #672 (`47174616426`) for commit `7612164a35ba137968afbec068ef065ab519fdd4` passed both jobs: the complete `validate` job, including the new final acceptance audit, and `backend-integration`, including PostgreSQL integration and desktop/touch-emulated Playwright browser smoke tests.
- Render deployment `dep-dc8rakhm348s739s0jig` for that commit is confirmed **Live**.
- Physical iPad Safari/Xbox, human visual review, real two-device multiplayer, and production account/database tests remain external sign-off blockers; they are not covered by CI.


## Stage 79 — Requirement 28: final delivery package

### Delivery artifacts
- Added `DELIVERY_MANIFEST.md` as the project's delivery index.
- Refreshed `README.md` with the current Stage 78 verified release, live game, project ZIP, standalone HTML, handoff, acceptance matrix, and traceability links. Removed the stale summary that identified Stage 74 as the latest release.
- Full current source package ZIP: https://github.com/LilLeeFR/planetary-dominion/archive/refs/heads/main.zip
- Live game: https://planetary-dominion.onrender.com
- Standalone browser file: `index.html.html`. The startup screen also provides **COPY ALL HTML CODE** and **DOWNLOAD COMPLETE HTML** actions. Export sanitizes server-injected TURN configuration; no secrets are included in the repository ZIP.

### Local run instructions
- Requires Node.js 20+ and PostgreSQL.
- Set `DATABASE_URL` and `SESSION_SECRET`, run `npm install`, then `npm start`.
- Open http://localhost:3000.
- Configure provider-issued TURN values in Render only when needed; never commit credentials.

### Verified release baseline
- Stage 78 code commit: `0f84a8d5020ef440318f67e91ebd297b86a97d7e`.
- GitHub Actions run #675: validation and backend-integration both passed, including PostgreSQL integration and desktop/touch-emulated browser smoke tests.
- Render deployment `dep-dc8rbbehg3cs73dr3no0`: Live.
- Subsequent Stage 79 commits update documentation/manifest only. Their own CI and Render statuses must be checked before reporting the documentation release as deployed.

### Release caveats
- The ZIP contains source and project configuration, not production database credentials, player records, or hosted service secrets.
- Do not replace the existing Render service/database or reset player saves.
- Physical iPad Safari, physical Xbox, human desktop visual playthrough, real two-device multiplayer recovery, and production account/cloud-save round-trip tests remain open.
- The multiplayer simulation is peer-to-peer with browser-host authority; backend services provide accounts, persistence, party coordination, and signaling, not a server-authoritative game world.


## Stage 80 — Requirement 29: final completion rule

- Audited all 30 master-prompt requirement sections and confirmed each section has an explicit status.
- Strengthened `scripts/test-final-acceptance-audit.js` to assert that Requirement 29 explicitly requires complete traceability, disclosure of limitations/blockers, and conditional final sign-off. The same gate checks Requirement 30's exact START CODING restriction and continuity of the existing repository.
- Final sign-off remains blocked by physical iPad Safari testing, physical Xbox testing, human desktop visual review, real two-device multiplayer recovery, and production account/PostgreSQL/cloud-save round-trip verification. Do not claim full acceptance until these are completed.


## Stage 81 — Requirement 30: command authorization and project continuity

**Scope:** Final audit of the master prompt's exact coding-authorization restriction and continuity of the original project.

- Confirmed the exact `START CODING` authorization was supplied before implementation began.
- Confirmed all work remained in `LilLeeFR/planetary-dominion` on `main`; the existing game, backend, PostgreSQL integration, account/save architecture, Render service, and project history were preserved.
- Stage 80's final acceptance audit explicitly tests the Requirement 30 authorization and continuity statements.
- GitHub Actions run #684 (`47180392574`) passed both jobs:
  - `validate`: all registered regression checks and final acceptance audit passed.
  - `backend-integration`: PostgreSQL account/save/friend/party/WebSocket tests and desktop/touch-emulated Playwright smoke tests passed.
- Render deployment `dep-dc8rp168n64s738gq7n0` for commit `2997915b92560ea3824f131b44232ea4e4a0a737` was confirmed Live before the Stage 81 documentation commits. Verify the newest documentation commit's CI and Render status before describing those docs as deployed.

### Final status and remaining external sign-off
All 30 numbered master-prompt requirements now have traceability entries and explicit statuses. The process restrictions are satisfied, and the project is packaged. Do not describe the entire game as fully accepted until the following have actually been performed:
- Physical iPad Safari testing and performance profiling.
- Physical Xbox controller testing across gameplay and menus.
- Full manual desktop playthrough and human visual review.
- Real two-device multiplayer disconnect/reconnect and host-recovery testing.
- Production PostgreSQL, account, and cloud-save round-trip verification.

The current main-branch project ZIP remains available at https://github.com/LilLeeFR/planetary-dominion/archive/refs/heads/main.zip. Do not reset or replace the existing Render service/database or player saves.


## Quality audit batch 1 — tutorial, wildlife personality, and UI smoke coverage

**Verified source baseline before this documentation update:** `d737896cee9271e5a4c0d2845d65f4d3ae0cae95`.

- Expanded the guided tutorial to 16 lessons and the full field guide to 20 chapters, adding wildlife scanning/research, vehicles, equipment/weapons, maps/POIs/weather, multiplayer, controls, accessibility, and recovery guidance.
- Fixed a real UI issue discovered by Playwright: the Tutorial Guide action was unavailable during initial homeworld selection. It is now visible while a guided tutorial is active.
- Replaced remaining hard-coded `/10` progress labels with the actual tutorial lesson count.
- Added deterministic species temperament descriptions to the wildlife research gallery, plus species/individual-specific idle gaze and blinking.
- Added `scripts/test-ui-tutorial-personality.js` and registered it in CI.
- Extended Playwright browser smoke to open the guided tutorial, verify 16 lessons, advance one lesson, and hide the guide.
- The first new browser run failed on the missing initial-selection guide button. That defect was fixed; the next static test found a second stale `/10` label, also fixed. The final run below passed.
- GitHub Actions run #698 (`47183209462`) for commit `d737896cee9271e5a4c0d2845d65f4d3ae0cae95`: both `validate` and `backend-integration` passed. The latter includes PostgreSQL account/save/friends/party/WebSocket integration and desktop/touch-emulated Playwright browser smoke.
- Render deployment `dep-dc8s06rlmp6s7384fn10` for that commit is confirmed **Live**.
- Standalone `index.html.html` was synchronized byte-for-byte with `index.html`.

**Important remaining quality gaps:** the guided tutorial still uses player-confirmed lesson advancement rather than verifying every objective automatically. The current creature models remain stylized procedural low-poly geometry; personality and idle animation have been improved, but realistic visual quality still needs human review and a dedicated anatomy/art pass. The button tests cover shared callback wiring and representative browser interactions, not every conditional button in every gameplay state. Physical iPad/Xbox testing, full human visual review, real two-device multiplayer recovery, and production cloud-save round-trip remain external acceptance blockers.

See `QUALITY_AUDIT.md` for the complete audit findings and next-pass checklist.


## Whole-game quality audit — Batch 2: creature anatomy and personality

**Verified game source commit:** `c68e41eed858a788620a1ee7b2eeb931c10b452f`.

- Rebuilt active `fpCreatureModel` as a multi-part procedural anatomy: separate chest/rump/neck/head, muzzle/jaw/nose/nostrils/brows/eyes, optional ears/whiskers, articulated upper/lower limbs and knees, feet/toes/claws/hooves, segmented tail, dorsal structures, armor, and species-specific additions.
- Flying fauna now use paired articulated wings with membrane surfaces, spars, and individual feather structures.
- Extended `fpWildlifeAnimate` with proportion-preserving breathing/blinking, head/neck/ear/antenna/jaw/tail/limb/knee/wing/fin animation.
- Extended `fpCreatureUpdate` so all eight deterministic temperament profiles influence actual movement decisions, not only gallery text/idle movement.
- Fixed the animation scale drift by retaining each mesh's authored base scale and applying breathing/blinking as multipliers.
- Expanded `scripts/test-wildlife-anatomy.js` for body plan, joints, face, wings, behavior branches, and scale preservation.
- Extended `scripts/test-browser-smoke.js` to instantiate every fauna entry with real Three.js, run the animation update, and assert valid rig/face/limb/wing structures and finite transforms.
- GitHub Actions run #717 (`47184871001`) on the verified source commit: both `validate` and `backend-integration` passed. Backend integration includes PostgreSQL account/save/friends/party/WebSocket tests and the desktop/touch-emulated Playwright browser suite.
- Render deployment `dep-dc8s4d68bjmc73e9e63g` for the verified game source commit is **Live**.
- `index.html.html` was synchronized byte-for-byte with `index.html`.

**Visual caveat:** the creature models remain procedural and stylized. Automated construction/animation checks cannot certify photorealistic appearance. Human visual review of each species in-game and any resulting art refinements remain necessary.

See `QUALITY_AUDIT.md` for the complete two-batch quality audit and the next priorities: exhaustive button interaction coverage, full graphics review, and tutorial objective coverage.


## Whole-game quality audit — Batch 3: UI, graphics, and tutorial

**Verified source baseline:** `c5164267e5fbc8cdac0fbf7060892929ef1dd195`.

- Added Playwright navigation coverage for New Game, Save Slots, Settings, Credits, Multiplayer, Controls Center, and the Guided Tutorial. The test verifies main-menu callback wiring and a live settings toggle.
- Fixed a real bug in `mpPanel()`: the main-menu Multiplayer button used to leave the menu overlay active over the multiplayer panel, blocking its controls. The panel now closes the menu overlay before opening.
- Added building-specific 3D silhouettes: solar panels, spaceport landing pad and lights, wind rotor/hub, farm crops, warehouse loading dock/vents, research facility towers/antennas, and alloy foundry crucible/chimney.
- Added `scripts/test-graphics-quality.js` and registered it in CI. The browser smoke test instantiates all catalogued building types with real Three.js and checks their geometry counts and transforms.
- Expanded the guided tutorial to 19 lessons, including POIs/Waystones, weather/day/night/survival, and device controls/accessibility. Lesson advancement now checks relevant actions/state; actual construction, wildlife scans, and biological samples are required for their respective lessons. A skip action prevents players from getting trapped when an objective is unavailable.
- Added a tutorial victory guide for Dominion, Prosperity, Science, and Federation goals, with the Solo AI-only boundary explained.
- CI run #745 (`47188390994`): `validate` success and `backend-integration` success. Backend job includes PostgreSQL account/save/friends/party/WebSocket integration and desktop/touch-emulated Playwright browser smoke.
- Render deployment `dep-dc8sdd5g1s2s739pbmb0` for the verified source baseline is **Live**.
- Standalone `index.html.html` is synchronized byte-for-byte with `index.html`.

**Limitations remain:** browser tests cover menu navigation, representative actions, action wiring, and real Three.js model construction, but not every conditional gameplay button in every game state. Human visual inspection of all graphics and creatures, physical iPad Safari/Xbox testing, real two-device multiplayer recovery, and production account/cloud-save verification are still required for full acceptance.


## Whole-game quality audit — Batch 4: action safety and terrain shading

- Starting main commit: `bc949c4828ec4fe67bfd6ebd01d53ab694d20c74` (Batch 3, run #747 and Render Live).
- Hardened the shared action-bar button factory with explicit button type, accessible labels/titles, disabled state for missing callbacks, and guarded click-handler assignment.
- Added `scripts/test-ui-action-accessibility.js` and registered it in CI; extended `scripts/test-ui-tutorial-personality.js` with the same button-contract checks.
- Improved streamed planetary terrain with biome-specific slope shading based on computed vertex normals and a rough low-metalness MeshStandardMaterial.
- Extended `scripts/test-graphics-quality.js` to assert the new shading path.
- `index.html.html` is synchronized byte-for-byte with `index.html`.
- Remaining limitations: automated checks cannot guarantee every contextual button works in every live state or certify human-perceived graphics quality. Physical iPad/Xbox, complete manual playthrough, two-device multiplayer recovery and production cloud-save verification remain outstanding.
