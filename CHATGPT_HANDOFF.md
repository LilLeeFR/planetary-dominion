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
- Stage 38 feature merge commit: `4cd22d95c74618ab57471d26ef95bb0f3f741973`
- Stage 38 hardening merge commit: `c02ea2f36011b77c06859dbba13ae7b3b78cce76`
- Stage 38 hardening pull request: https://github.com/LilLeeFR/planetary-dominion/pull/8
- Stage 38 Render deployment: `dep-dc883ksipgvc73aakup0` — `live`.
- Stage 39 merge commit: `9026398bbe48a37c0cd318f1efa749df8c62992c`.
- Stage 39 pull request: https://github.com/LilLeeFR/planetary-dominion/pull/9
- Stage 39 CSS formatting hotfix commit: `657b208862ecf6c575e3c478b782602e7b0a8db2`.
- Stage 39 validation hardening commit: `b1565bcfb218893b2dd221229b0076c316407ebd`.
- Stage 39 GitHub Actions validation: run #14 — all steps passed.
- Stage 39 Render deployment: `dep-dc889irm3g5s73bqls50` — `live` (historical Stage 39 deployment).
- Stage 40 deployment-map PR #10: https://github.com/LilLeeFR/planetary-dominion/pull/10
- Stage 40 merge commit: `9ef2a828e0b889ee0fb20596aa1294e5f3312b3a`.
- Stage 40 spawn-safety hotfix PR #11: https://github.com/LilLeeFR/planetary-dominion/pull/11
- Stage 40 spawn-safety merge commit: `691d6083217703b0c3ad25eca362f4b39c02a826`.
- Stage 40 GitHub Actions run #25: all steps passed on latest `main`.
- Stage 40 Render deployment: `dep-dc88evkipgvc73abajcg` — `live` (latest main commit `691d6083217703b0c3ad25eca362f4b39c02a826`).
- Stage 41 pull request: https://github.com/LilLeeFR/planetary-dominion/pull/13
- Stage 41 merge commit / current main commit: `244fdfe4ac9465346431f4f6e1da1687bd182939`.
- Stage 41 GitHub Actions main validation: run #34 — all steps passed.
- Stage 41 Render deployment: `dep-dc88obutlv9c7386qo10` — `live`.
- Stage 42 pull request: https://github.com/LilLeeFR/planetary-dominion/pull/14
- Stage 42 merge commit / current main commit: `51f2a64e1d065b5a12da1d817031180a25de1a62`.
- Stage 42 GitHub Actions main validation: run #42 — all steps passed.
- Stage 42 Render deployment: `dep-dc88srou01pc73ebcrpg` — `live`.



## Important development rules

1. Continue the existing game. Do not replace it with a smaller demo, rewrite it from scratch, or remove working systems.
2. Inspect the current repository files before every stage. Treat the current `main` branch as the source of truth.
3. Preserve accounts, password hashing, login, profiles, cloud saves, local saves, multiplayer, friends, parties, signaling, spaceship travel, planets, colonies, buildings, resources, research, missions, diplomacy, AI civilizations, wildlife, vehicles, and all other working systems.
4. Preserve existing player progress. Make save migrations backward-compatible and supply safe defaults for older saves. Never wipe saves.
5. AI warfare is for Solo Play Against AI only. Never add AI warfare to multiplayer.
6. Support desktop, iPad Safari/touch, keyboard/mouse, and Xbox controllers wherever the feature applies.
7. Make changes in a separate stage branch, run checks, open a pull request, review the diff, then merge to `main` only after the stage is complete. The Render service auto-deploys from `main`; verify the actual deployment status before saying it is live.
8. Do not claim a stage is complete if any requirement is unfinished. Do not report partial work as a completed stage. If a stage is too large, split it into smaller stages and clearly state what remains.
9. After each completed stage, provide a concise report of what changed, what was preserved, what checks passed, the GitHub commit/PR, and the Render deployment status. Then stop and wait for the user's exact `CONTINUE` before starting the next stage.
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

Merged into `main` and confirmed Live on Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/6
- Merge commit: `55c749557f7eb61898224d24b7961cbaa2e4f757`
- Render deployment: `dep-dc87mcmtlv9c7384pjkg` — `live`.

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

### Stage 38 — Weapon Modifications

Merged into `main`, hardened, and confirmed Live on Render.

- Feature pull request: https://github.com/LilLeeFR/planetary-dominion/pull/7
- Feature merge commit: `4cd22d95c74618ab57471d26ef95bb0f3f741973`
- Hardening pull request: https://github.com/LilLeeFR/planetary-dominion/pull/8
- Hardening merge commit: `c02ea2f36011b77c06859dbba13ae7b3b78cce76`
- Render deployment: `dep-dc883ksipgvc73aakup0` — `live`.
- Current game URL: https://planetary-dominion.onrender.com

Implemented:
- Expanded the existing workbench with 12 attachment options across optics/scopes, barrels, muzzle devices, energy magazines, cooling, grips, and stocks.
- Each weapon only displays compatible modifications. The existing 13-weapon catalog remains intact, and every weapon has multiple compatible options.
- Preserved the existing attachment array format and legacy identifiers (`stabilizer`, `capacitor`, and `cooling`) so prior saves and purchases remain valid.
- Added purchase and removal confirmation. Purchase confirmation rechecks compatibility, duplicate ownership, and the current Military Research Point balance before deducting the exact cost. Removal is confirmed and does not refund points.
- Modifications are stored separately for each weapon in the existing `S.armory.attachments` save data.
- Effects are connected to live first-person combat: accuracy/spread, recoil, damage, fire rate, projectile range, heat per shot, energy capacity, and cooling.
- Added physical attachment geometry to the first-person weapon model.
- Fixed the modification workbench's primary/sidearm selector so changing the selected weapon also rebuilds the held first-person model and refreshes the HUD. Switching weapons clears any stale pending modification confirmation.
- No new currency was added; all purchases use existing Military Research Points.

Validation:
- Game inline JavaScript and backend `server.js` parse successfully.
- Isolated checks verified all 13 weapons, all 12 unique modification definitions, positive costs, per-weapon compatibility, all required attachment categories, and all eight gameplay effect types.
- Isolated behavior checks covered purchase confirmation, cancellation without charge, exact point deduction, duplicate protection, removal without refund, balance recheck at confirmation, incompatible-mod rejection, legacy attachment preservation, and per-weapon saved configurations.
- First-person weapon-switch checks verified the selected slot, held model rebuild, HUD refresh, and clearing of stale pending confirmation.
- Fixed the escaped inline-script matcher in `scripts/validate-game.js` and expanded its catalog/integration checks.
- GitHub Actions workflow `.github/workflows/validate-game.yml` passed both the game/catalog validation job and backend syntax check.
- Render build succeeded; app logs confirmed `Planetary Dominion listening on 10000`, and deployment status is `live`.
- Physical browser visual testing and physical iPad Safari/Xbox controller testing were not available in this environment.

### Stage 39 — Vehicle Garage

Merged into `main`, deployed, and confirmed Live on Render. Automated validation passed. The latest Stage 39 code and validation updates are included in the package branch.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/9
- Merge commit: `9026398bbe48a37c0cd318f1efa749df8c62992c`
- CSS formatting hotfix: `657b208862ecf6c575e3c478b782602e7b0a8db2`
- Validation hardening: `b1565bcfb218893b2dd221229b0076c316407ebd`

Implemented:
- Turned the existing Garage tab into a dedicated vehicle ownership, comparison, and selection system with distinct vector silhouettes and detailed cards.
- Preserved the four vehicle identities and their existing world models: six-wheel exploration rover, four-wheel rapid buggy, six-wheel armored transport, and magnetic hovercraft.
- Added permanent unlock prices of 120, 170, 240, and 320 Military Research Points respectively. Purchases use existing `S.mil`; no new currency was introduced.
- Added explicit purchase confirmation and cancellation, balance rechecks, exact one-time deduction, duplicate-purchase protection, insufficient-balance protection, and automatic selection after purchase.
- Vehicle cards show description, top speed, acceleration, durability, handling, storage, terrain capability, drive type, ownership, selection, cost, and affordability.
- Saved Garage ownership in `S.vehicleGarage` and the expedition selection in the existing `S.explorationGarageSelection` field.
- Added backward-compatible migration of previously researched vehicle technologies, previously selected vehicles, and parked vehicles. Existing parked vehicle position, health, cargo, and world record remain preserved.
- Removed the duplicate vehicle technology purchase group from the Technology Tree. Legacy technology IDs remain in the save model solely so old progress can migrate without losing unlocks.
- The field vehicle panel opens the Garage for locked vehicles, allows selection of owned vehicles, and only deploys the currently selected owned vehicle. Existing physical entry/exit, parked vehicle restoration, cargo, and vehicle world model behavior remain connected.
- Cleared pending purchase confirmations when leaving the Garage or closing the panel.
- Added distinct Garage vehicle silhouettes; the stylesheet newline issue was corrected in the Stage 39 hotfix.

Validation:
- GitHub Actions run #14 passed: full inline game JavaScript parse, 13-weapon/12-modification integration/catalog validation, four vehicle catalog and price checks, Garage purchase and save migration tests, and backend syntax check.
- Isolated Garage behavioral tests passed for new-save defaults, insufficient balance, cancellation, balance recheck, exact deduction, duplicate protection, selection restrictions, and legacy migration.
- Physical browser visual testing and physical iPad Safari/Xbox controller testing were not available in this environment.

### Stage 40 — Full-screen Deployment Map

<badge>COMPLETE</badge> Merged into `main`, automated validation passed, and the latest Stage 40 hotfix is confirmed Live on Render.

- Deployment Map PR #10: https://github.com/LilLeeFR/planetary-dominion/pull/10
- Stage 40 merge commit: `9ef2a828e0b889ee0fb20596aa1294e5f3312b3a`
- Spawn-safety hotfix PR #11: https://github.com/LilLeeFR/planetary-dominion/pull/11
- Spawn-safety merge commit / current Stage 40 main commit: `691d6083217703b0c3ad25eca362f4b39c02a826`
- GitHub Actions run #21 (Stage 40 feature): passed all steps.
- GitHub Actions run #23 (spawn-safety hotfix): passed all steps.
- Render deployment: `dep-dc88evkipgvc73abajcg` — `live`, deployed commit `691d6083217703b0c3ad25eca362f4b39c02a826`.
- Live game: https://planetary-dominion.onrender.com

Implemented:
- The preparation Deploy action now opens a dedicated full-screen deployment selector; it no longer starts first-person exploration immediately.
- The map presents saved surveyed terrain and only valid destinations: the owned colony City Center, owned deployment-capable facilities/mines, worker residences/houses, habitats, the landed Pioneer, already discovered/activated waystones, and explicitly approved discovered POIs.
- Hidden waystones and unapproved POIs are filtered out. The destination list and map pins use the same verified catalog.
- Each option has a clear type label, selected state, details, coordinates, and an explicit confirmation button. Empty-state guidance appears when no valid destination exists.
- Mouse and touch can select destinations from the list. Xbox/gamepad navigation supports focus, D-pad/left-stick movement, A to activate/confirm, and B to return. Keyboard Escape, Back, and Cancel return to the loadout without leaving preparation.
- Confirmation rebuilds the valid destination catalog and rechecks the selected ID immediately before starting exploration. The chosen spawn target is handed to the existing first-person entry path through a narrow pending-target handoff.
- Spawn points for return-capable facilities, the Pioneer, discovered waystones, and approved POIs are spaced outside the existing 5.25 m return interaction radius, preventing an immediate return action on spawn. The City Center uses its own safe nearby spawn offset.
- Existing account, save, exploration, loadout, weapon, modification, and Garage state are preserved. Stage 40 does not implement Stage 41's full restoration or first-deployment City Center rules.
- Added `scripts/test-deployment-map.js` and wired it into GitHub Actions. Tests cover valid/invalid destination types, hidden waystones, POI approval, residence/habitat support, spawn-offset safety, map opening without deployment, cancel/back, explicit confirmation, selected-target handoff, and controller integration.

Validation:
- Run #21 passed game JavaScript/catalog validation, vehicle Garage purchase/save migration tests, deployment-map filtering/confirmation tests, and backend syntax validation.
- Run #23 passed the same checks plus safe spawn-distance and deployment lifecycle tests.
- Run #25 passed on the latest `main` commit after merge, confirming the complete repository validation workflow.
- Render build completed and deployment `dep-dc88evkipgvc73abajcg` is confirmed `live` for the latest main commit.
- Physical browser visual testing and physical iPad Safari/Xbox controller testing were not available in this environment; do not claim those were performed.

### Stage 41 — Complete Deployment

<badge>COMPLETE</badge> Merged into `main`, all automated validation passed, and the latest deployment is confirmed Live on Render.

- Pull request #13: https://github.com/LilLeeFR/planetary-dominion/pull/13
- Merge commit: `244fdfe4ac9465346431f4f6e1da1687bd182939`
- GitHub Actions pull-request validation: passed all steps.
- GitHub Actions main-branch validation: run #34 — all steps passed.
- Render deployment: `dep-dc88obutlv9c7386qo10` — `live`, deployed commit `244fdfe4ac9465346431f4f6e1da1687bd182939`.
- Live game: https://planetary-dominion.onrender.com

Implemented:
- Returning players receive a **Last Saved Position** destination on the Stage 40 full-screen deployment map. It is selected by default and uses the exact saved player coordinates, yaw, and pitch.
- Players may still explicitly select another valid destination. Confirmation rebuilds/revalidates the destination catalog and hands the selected location and saved orientation into first-person entry.
- First-time deployment defaults to the owned **City Center** when that valid location is available, rather than the Pioneer or an arbitrary/random terrain coordinate.
- The selected primary weapon, selected sidearm, per-weapon upgrades, installed modifications, and active weapon slot are preserved. The active slot is saved in `S.armory.activeSlot`; legacy saves safely default to the primary slot. Weapon slot changes through keyboard, loadout, purchase, and equipment controls persist.
- The selected owned Garage vehicle is restored and validated against the saved Garage ownership list. Existing parked vehicle records are restored with their type, position, heading, health, and cargo.
- Every normal save/autosave now snapshots the live exploration position and orientation before serialization. The snapshot includes surveyed cells, claimed POIs, discovered waystones/locations, scanned species and creatures, biological remains, parked vehicle state, and survival metrics.
- Existing surface reconstruction continues to restore colony structures, resource deposits, the landed Pioneer, wildlife/ecosystem state, biological remains, and parked vehicles.
- The existing save format remains version 13. No save wipe, account reset, currency change, or incompatible schema migration was introduced.

Validation:
- Added `scripts/test-complete-deployment.js` and wired it into `.github/workflows/validate-game.yml`.
- Tests cover returning-player saved-position default, first-time City Center default, explicit alternate destination handoff, saved yaw/pitch, selected primary/sidearm and modifications, active weapon slot migration, selected Garage vehicle, current-position autosave, discoveries, survival, biological progress/remains, and parked vehicle health/cargo.
- GitHub Actions run #34 passed the game JavaScript syntax/catalog validator, existing vehicle Garage tests, Stage 40 deployment-map tests, Stage 41 complete-deployment tests, and backend syntax validation.
- Physical browser visual testing and physical iPad Safari/Xbox hardware testing were not available in this environment; do not claim those were performed.

### Stage 42 — Exit Restrictions

**COMPLETE** — merged into `main`, all automated checks passed, and the matching Render deployment is confirmed Live.

- Pull request #14: https://github.com/LilLeeFR/planetary-dominion/pull/14
- Merge commit / deployed `main` commit: `51f2a64e1d065b5a12da1d817031180a25de1a62`
- GitHub Actions main-branch validation: run #42 — all steps passed.
- Render deployment: `dep-dc88srou01pc73ebcrpg` — `live`.
- Live game: https://planetary-dominion.onrender.com

Implemented:
- Returning from first-person exploration now requires physically standing within interaction range (5.25 game units) of a valid return point: the landed Pioneer, an activated/discovered waystone, or an eligible owned colony building/facility (the existing return-building allowlist includes appropriate mines, residences, habitats, and facilities).
- The player must hold the interaction for **1.5 seconds**. An on-screen progress hint names the selected return point and displays progress.
- The hold is locked to the exact selected return-point ID. Releasing early, walking away, switching to another return point, losing focus/visibility, or disconnecting the controller cancels the hold.
- Keyboard: hold **E**. Touch: hold **INTERACT** or **HOLD TO RETURN**. Standard gamepad: hold **X**. The controller B button no longer returns; it displays guidance instead. X still exits a vehicle when the player is driving.
- Interacting with an undiscovered waystone activates/discovers it without instantly returning; the player must then complete the hold.
- Remote exits are blocked through Escape, Tab, controller B, the command menu, and the exploration toolbar. The toolbar equipment action is correctly labelled **EQUIPMENT**. The existing zoom function already blocks zoom transitions while in first-person exploration; controller zoom is likewise limited to orbital/planet views.
- A confirmed return calls `fpSavePosition()` before the transition, preserving the current location, orientation, discoveries, POIs, biological progress, survival state, and parked vehicle state using the existing version 13 save format. No save wipe or schema-version change.
- The existing vehicle-entry requirement remains: exit the vehicle before starting a return hold.

Validation:
- Added `scripts/test-exit-restrictions.js` and wired it into `.github/workflows/validate-game.yml`.
- Tests cover valid Pioneer/waystone/building return points, hidden waystone and enemy-building rejection, location-locked hold progress, the 1.5-second threshold, early release and movement-away cancellation, unauthorized direct-exit rejection, keyboard/touch/controller controls, remote-exit guards, and save-before-return.
- GitHub Actions main run #42 passed JavaScript/catalog validation, Garage tests, Stage 40 deployment-map tests, Stage 41 deployment-restoration tests, Stage 42 exit-restriction tests, and backend syntax validation.
- Physical browser visual testing and physical iPad Safari/Xbox hardware testing were not available; do not claim those were performed.

## Remaining stage roadmap

- **Stage 37 — Weapons and Research Point Unlocks:** COMPLETE. Individual weapon research prices, affordability, technology gates, confirmation, persistent unlocks, auto-equip, duplicate protection, distinct vector weapon previews, and legacy-save migration. Uses existing Military Research Points only.
- **Stage 38 — Weapon Modifications:** COMPLETE. Compatible attachments, saved per-weapon configurations, purchase/removal confirmations, existing-currency charging, and live combat-stat/model effects.
- **Stage 39 — Vehicle Garage:** COMPLETE. Four permanent vehicle unlocks, detailed comparison cards and visual silhouettes, Military Research Point purchases with confirmation and balance safeguards, persistent ownership/selection, legacy-save migration, and selected-vehicle deployment gating. Preserve the six-wheel rover, four-wheel buggy, armored vehicle, and hover vehicle identities.
- **Stage 40 — Deployment Map: COMPLETE.** Full-screen selector, surveyed/discovered valid destinations only, approved POI and waystone filtering, owned colony/facility/residence/habitat options, landed Pioneer, mouse/touch/controller navigation, explicit confirmation, safe spawn spacing, and cancel/back to loadout.
- **Stage 41 — Complete Deployment: COMPLETE.** Confirmed destination handoff, returning-player saved-position default and orientation, first-time City Center default, selected main/sidearm weapons and modifications, active weapon slot, selected owned Garage vehicle, parked vehicle cargo/health/position, live exploration autosave snapshots, and backward-compatible v13 saves.
- **Stage 42 — Exit Restrictions: COMPLETE.** Return only from a nearby valid Pioneer, discovered/activated waystone, or eligible owned colony facility; require a 1.5-second location-locked hold using keyboard, touch, or controller; cancel on release/movement/focus loss; block Escape/Tab/controller B/menu remote exits; save the full exploration snapshot before returning.
- **Stage 43 — Movement and Control Repair: NEXT.** polished first-person walking/running/jumping/look, gravity, collision, slopes, animations, sounds, touch controls, keyboard/mouse, and Xbox controls.
- **Stage 44 — Terrain and Chunk Persistence:** finite continuous spherical worlds, longitude wrap, poles, deterministic chunks, varied planet-specific biomes, chunk loading/unloading, and persistence of important world data.
- **Stage 45 — Wildlife and Ecosystem Persistence:** distinct species and animations, food chains, predator/prey behavior, wildlife persistence through chunk unload, and believable reactions.
- **Stage 46 — Vehicle Physics and Persistence:** real steering, acceleration, braking, suspension, wheel rotation or hover behavior, collision, entry/exit, sounds, headlights, damage, cargo, and parked-state persistence without duplicates.
- **Stage 47 — Points of Interest:** distinct waystones and varied POIs (alien monuments, research facilities, crashed ships, geological landmarks, outposts, etc.), discovery fog, external container searches, and saved rewards.
- **Stage 48 — Biological Research:** animal-only scanner, scan discovery, defeat/approach/collect physical biological sample, research completion and Research Point rewards, permanent species gallery, and anti-repeat reward safeguards.
- **Stage 49 — Solar System and Travel:** fully integrated solar-system display, physical spaceship routes, meaningful travel time, arrival state, correct landing, and no zoom bypass.
- **Stage 50 — AI Civilization Completion:** solo-only AI resource gathering, colonies, research, expansion, fleets, defense, diplomacy, warfare, battles, invasions, blockades, planet capture, AI-vs-AI, treaties, and military progression. Never introduce AI warfare to multiplayer.
- **Stage 51 — Final Integration:** integrate and audit all systems, repair regressions, verify saves/migrations, responsive UI, controls, rendering, performance, and deployment.

## Detailed gameplay requirements to preserve and finish

### Camera, planets, and travel
The intended camera has three smoothly connected scales: full solar system, normal spherical planet view, and close planetary exploration preparation. The normal planet view must not auto-spin. Zooming very close opens preparation; it must not immediately enter first person. Exiting preparation returns to planet view. Zooming far out from planet view reveals the whole solar system. The player must physically travel by spaceship; selecting a planet is not arrival. Exploration is only available after the ship has arrived.

### Exploration preparation and equipment
The preparation screen must show Main Weapons, Pistols, modifications, Garage, Research Point balance, selected equipment, Deploy, and Exit. Exit is only available before deployment and only closes preparation. Weapons must have meaningful stats, prices, research status, and actual gameplay behavior. Use existing Research Points; do not invent a new currency.

### Vehicles
Maintain four distinct vehicle types, each shown in the Garage with a visual preview and permanent Military Research Point unlock (120 rover, 170 buggy, 240 armored transport, 320 hovercraft). Purchases use the existing Military Research balance, require confirmation, recheck the balance, and save ownership. Existing researched, selected, or parked vehicles migrate as already owned. The Garage selection is saved and must match the vehicle chosen for field deployment. Legacy vehicle technology IDs remain only for save migration; new vehicle purchases are made in the Garage.

Maintain these four vehicle types:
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

## Instructions for the next ChatGPT conversation

Start by reading this handoff file and inspecting the current `main` branch and latest Render deployment. Do not redo Stages 34–42. Stage 42 is merged and deployed Live. The next task is **Stage 43 — Movement and Control Repair**: audit and finish first-person walking, running, jumping, camera look, spherical gravity/orientation, slope handling, collision, animation and sound feedback, and the keyboard/mouse, touch, and Xbox control paths. Preserve Stage 42's physically gated return flow and Stage 41 save/deployment restoration. Add automated regression tests, inspect all changes, merge only after checks pass, confirm Render Live, update this handoff and provide the complete ZIP. Wait for the user's next exact `CONTINUE` before coding Stage 43.
