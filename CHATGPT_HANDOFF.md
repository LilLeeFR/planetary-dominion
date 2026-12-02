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

Implementation is on feature branch `stage-43-movement-controls`, pull request #15; not yet merged at the time this guide revision was prepared.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/15
- Current reviewed feature head: `4ad0dde6d574dad22f02013f582dce58da0b62a8`.

Changes:
- Improved on-foot acceleration and deceleration for walking and sprinting.
- Added multi-pass collision resolution against buildings, waystones, the landed Pioneer, and parked vehicles, with velocity sliding along collision normals.
- Replaced the old near-zero-vertical-velocity jump condition (which could allow a jump near the apex) with a buffered grounded/coyote-time jump gate.
- Added subtle movement camera bob and step/landing audio cues.
- Prevented movement keys from scrolling the browser during first-person play.
- Ensured touch sprint releases on pointer loss and controller disconnect clears held sprint/scan inputs.
- Added `scripts/test-movement-controls.js` and wired it into GitHub Actions.

GitHub Actions run `46976519219` passed all existing project checks and the new movement regression step on the prior PR head `f26c081e83dc7b711bde549c1456206540fed424`. The final tiny follow-up removed the obsolete legacy jump flag assignment; a fresh run for the latest head should be checked before merge.

Physical browser, iPad Safari, and Xbox controller hardware testing remain unavailable in this environment. Do not claim those tests were performed.

## Remaining stage roadmap

- **Stage 37 — Weapons and Research Point Unlocks:** COMPLETE. Individual weapon research prices, affordability, technology gates, confirmation, persistent unlocks, auto-equip, duplicate protection, distinct vector weapon previews, and legacy-save migration. Uses existing Military Research Points only.
- **Stage 38 — Weapon Modifications:** compatible scopes, optics, barrels, muzzles, magazines, grips, stocks, recoil/accuracy/reload improvements; saved configurations and actual gameplay effects.
- **Stage 39 — Vehicle Garage:** separate garage, detailed vehicle cards, Research Point unlocks, selection persistence, and correct vehicle spawn. Preserve the six-wheel rover, four-wheel buggy, armored vehicle, and hover vehicle identities.
- **Stage 40 — Deployment Map:** full-screen map opened by Deploy, discovered locations only, valid deployment points, labels/info, confirmation, and return to loadout.
- **Stage 41 — Complete Deployment:** deploy only after confirming a location; restore world state, selected weapons/mods, selected vehicle, and player position; first-time deployment begins at a recognizable City Center.
- **Stage 42 — Exit Restrictions:** after deployment, no instant exit or zoom escape. The player must physically reach and interact with a valid discovered return point (landed ship, owned mine/habitat/approved building, or discovered waystone), hold the interaction, then save and return to planetary view.
- **Stage 43 — Movement and Control Repair:** polished first-person walking/running/jumping/look, gravity, collision, slopes, animations, sounds, touch controls, keyboard/mouse, and Xbox controls.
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

## Instructions for the next ChatGPT conversation

Start by reading this handoff file and inspecting the current `main` branch, latest GitHub Actions checks, and Render deployment. Stages 34–42 are already merged. Finish and verify Stage 43 PR #15 before calling it complete; do not assume the PR is merged just because the feature branch exists. After Stage 43 is merged and Render is confirmed Live, update the stage status, create and verify a complete project ZIP plus continuation guide, then stop and wait for the user's exact `CONTINUE`. The next stage after Stage 43 is Stage 44 — Spherical Terrain and Chunk Persistence.
