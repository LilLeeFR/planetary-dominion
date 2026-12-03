'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const server=fs.readFileSync('server.js','utf8');
const workflow=fs.readFileSync('.github/workflows/validate-game.yml','utf8');
const acceptance=fs.readFileSync('MASTER_PROMPT_ACCEPTANCE.md','utf8');
const inline=html.split('<script').slice(1).map(part=>part.slice(part.indexOf('>')+1).split('</script>')[0]).filter(code=>code.trim());
for(let i=0;i<inline.length;i++)new vm.Script(inline[i],{filename:'index.html inline script '+(i+1)});
const required=[
 'authPassConfirm','Show password','function fpCanEnterExploration','function planetaryDayNightState',
 'function fpWildlifeReproductionTick','function fpHydrologyAt','function fpWeatherEffects',
 'function fpVehiclePhysicsUpdate','function fpProjectileTick','function armoryTick',
 'function fpBuildArrivalCityCenter','function fpInsideArrivalCityCenter','function fpPreferredExplorationLocation',
 'function equipmentSimulationPaused','function fpBioMissionCatalog','function buildMineAtDeposit',
 'function controlsPanel(page)','function buildStandaloneGameHTML','function downloadGameHTML',
 'vehicleEngineering','surveyArray','xenogenomics','adaptiveEcology','discoveredWaystones',
 'fpFullMap','fpMapWrap','FP.gravity='
];
for(const token of required)assert.ok(html.includes(token),'missing master-prompt integration: '+token);
assert.ok(html.includes('equipmentPauseActive&&S?.gameMode==="solo"&&!MP.role'),'equipment menu pause is restricted to solo mode');
assert.ok(html.includes('FPW.projectiles'),'personal weapon projectiles are represented in the game world');
assert.ok(server.includes('bcrypt.hash')&&server.includes('bcrypt.compare'),'server password hashing and verification are present');
assert.ok(server.includes('SESSION_SECRET'),'session signing secret is required');
const commands=[...workflow.matchAll(/run:\s*node\s+(scripts\/[^\s]+)/g)].map(m=>m[1]);
assert.ok(commands.length>=20,'full regression suite remains registered in CI');
for(const path of commands)assert.ok(fs.existsSync(path),'CI script is missing: '+path);
assert.ok(commands.includes('scripts/test-arrival-city-center.js'),'City Center and discovered exit-route regression is registered in CI');
for(const heading of ['Requirement-by-requirement status','External verification still required','Stage and source-of-truth notes'])assert.ok(acceptance.includes(heading),'acceptance matrix missing '+heading);
for(const term of ['iPad Safari','Xbox controller','Live production PostgreSQL','physical device'])assert.ok(acceptance.includes(term),'external limitation is not disclosed: '+term);
console.log('Stage 59 master-prompt acceptance audit passed: inline JavaScript parses; required gameplay/security integrations exist; every CI script resolves; and external device/live-database blockers are explicitly recorded.');
