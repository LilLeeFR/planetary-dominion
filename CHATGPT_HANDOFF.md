# PLANETARY DOMINION — CHATGPT CONTINUATION HANDOFF

This file is included so another ChatGPT conversation can continue the existing game without rebuilding it or losing the development plan.

## Live project

- GitHub repository: https://github.com/LilLeeFR/planetary-dominion
- Active branch: `main`
- Render game: https://planetary-dominion.onrender.com
- Render dashboard: https://dashboard.render.com/web/srv-dc7mj3navr4c73d96000
- Render deploys automatically from GitHub `main` on new commits.
- Stage 34 main merge commit: `66df11805711584ad5c9baa351ccd1af960d6056`\n- Stage 34 preservation-polish commit: `0ce9ba9d19aacce5be7a327d3daef73d80ccb783`
- Stage 34 pull request: https://github.com/LilLeeFR/planetary-dominion/pull/2\n- Stage 34 preservation-polish pull request: https://github.com/LilLeeFR/planetary-dominion/pull/3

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

Merged to `main` and deployed to Render.

### Stage 35 — Solar-System Zoom-Out Transition

Merged into `main` and deployed to Render.

- Pull request: https://github.com/LilLeeFR/planetary-dominion/pull/4
- Merge commit: `6a86380d297c65c3dc7a9a84e3e16c748703177f`

Implemented:
- Zooming outward from normal planetary view now automatically transitions to the existing solar-system scene at the outer planetary zoom threshold.
- The transition begins from the planet camera's current world-space direction and distance. The solar-system planet model adopts the current planetary-view orientation to avoid a sudden rotation jump.
- The camera smoothly expands outward while its target moves from the selected planet toward the solar-system center, revealing the star, planets, and orbital paths.
- The previously selected planet remains selected and its information panel reappears after the transition, while the camera stays framed on the full system.
- Removed the previous 1,600-unit cap from the explicit full-system framing calculation so larger systems can fit.
- Mouse wheel, touch pinch, keyboard zoom, and Xbox triggers share the existing zoom handler and therefore use the same transition.
- Active first-person exploration is excluded from this path; the physical return-point restrictions remain unchanged.
- No separate Solar System button was added.

Validation:
- Complete inline game JavaScript parsed successfully.
- Backend `server.js` parsed successfully.
- Isolated logic checks verified transition start at the outer zoom threshold, switch to system view, selected-planet retention, camera target return to the system center, and transition-lock release.
- Verified the mouse, touch, keyboard, and controller zoom paths continue to use the shared zoom function.
- Real browser visual testing and physical iPad/Xbox testing were not available.

Next stage: Stage 36 — Loadout Interface. Wait for the user's exact `CONTINUE` before beginning Stage 36.

Implemented:
- Removed the normal planet-panel Explore button.
- Zooming close to a solid planet now triggers the existing exploration equipment/loadout preparation panel at the actual camera-distance threshold.
- The camera smoothly approaches the threshold and is clamped before it can pass through the planet.
- The preparation panel has an explicit **EXIT TO PLANET VIEW** action. Closing it restores the normal planetary camera distance.
- Escape and the existing controller Back behavior close the preparation panel.
- Normal planetary management view no longer auto-rotates the planet; deliberate camera rotation remains.
- The existing spaceship arrival/travel gate is retained. The loadout entry checks that the Pioneer is docked at the selected planet.

Checks performed:
- Complete inline game JavaScript parsed successfully in the JavaScript engine.
- `server.js` parsed successfully.
- Isolated logic checks verified zoom clamping, opening at the camera threshold, blocking loadout while the ship is in transit, and restoring the normal camera after Exit.
- Confirmed no normal planet UI Explore button remains.
- Render deployment for commit `66df11805711584ad5c9baa351ccd1af960d6056` reached status `live`; Render logs show the Node server started and Render reported the service live.
- Full real-device browser interaction testing was not available from the development environment. Do not claim that iPad/Xbox end-to-end testing was performed.

### Next stage: Stage 36 — Loadout Interface

Implement the reverse camera transition from normal planetary view to the complete solar-system view:
- Zooming far out from the planet view should smoothly reveal the star, all planets, orbital paths, planetary positions, spaceships, and the selected planet information.
- No separate Solar System button should be required for this transition.
- Maintain a stable camera orientation and correct planet selection.
- Frame the full solar system when zoomed out and avoid leaving the camera looking into empty space.
- Do not let zoom bypass the active first-person exploration return-point restrictions.
- Preserve spaceship travel state and do not confuse selecting a planet with arriving there.

Do not begin Stage 36 until the user says `CONTINUE`.

## Remaining stage roadmap

- **Stage 36 — Loadout Interface:** polished exploration preparation screen with Main Weapons, Pistols, weapon modifications, Garage, Research Point balance, selected equipment, Deploy, and Exit.
- **Stage 37 — Weapons and Research Point Unlocks:** detailed weapon cards, statistics, research costs, locked/unlocked states, purchase confirmation, persistence, equip behavior, and no duplicate charges. Use existing Research Points only.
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

Start by reading this handoff file and inspecting the current `main` branch. Confirm Stage 34's merged commit and current Render deployment before making changes. Do not redo Stage 34. The next task is Stage 35. Wait for the user's exact `CONTINUE` before coding Stage 35, and apply the stage-completion rules above.
