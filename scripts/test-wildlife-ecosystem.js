const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(Boolean);
assert.ok(scripts.length, "game inline script exists");
for (let i = 0; i < scripts.length; i++) new vm.Script(scripts[i], { filename: "index.html inline script " + (i + 1) });

for (const token of [
  "FP_WILDLIFE_STATE_VERSION", "fpWildlifeNormalizeRecord", "fpWildlifeStateLimit",
  "fpWildlifePersistPlanet", "fpWildlifeRestoreCreature", "fpWildlifeSyncChunks",
  "fpWildlifeBuildCreatureFromRecord", "fpWildlifeChunkKeyAt", "fpWildlifeAnimate",
  "fpCreatureModel=function(sp)", "fpSpawnCreatures=function(p)",
  "fpEnsureChunks=function(p,force=false)", "fpKillCreature=function(creature"
]) assert.ok(html.includes(token), "missing wildlife integration: " + token);

function extractFunction(name) {
  const start = html.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "function exists: " + name);
  const signatureEnd = html.indexOf("){", start);
  assert.notEqual(signatureEnd, -1, "function body starts: " + name);
  const open = signatureEnd + 1;
  let depth = 0, quote = null, escape = false;
  for (let i = open; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "\`") { quote = ch; continue; }
    if (ch === "{") depth++;
    if (ch === "}" && --depth === 0) return html.slice(start, i + 1);
  }
  throw new Error("Unclosed function: " + name);
}
const context = vm.createContext({
  FP_WILDLIFE_STATES: new Set(["roaming","feeding","resting","hunting","fleeing","watching"]),
  FP_WILDLIFE_STATE_LIMIT: 256
});
vm.runInContext([
  extractFunction("fpWildlifeNormalizeRecord"),
  extractFunction("fpWildlifeStateLimit"),
  extractFunction("fpWildlifeChunkKeyAt")
].join("\n"), context);

const normalize = context.fpWildlifeNormalizeRecord;
const normalized = normalize({
  id: "grazer-1", species: "meadowgrazer", x: "12.5", z: -7,
  targetX: 14, targetZ: -4, homeX: 10, homeZ: -8,
  state: "feeding", stateTime: 99, speed: 99, hunger: -8, energy: 140,
  yaw: 1.25, chunkX: 3, chunkZ: -2
});
assert.equal(normalized.id, "grazer-1");
assert.equal(normalized.state, "feeding");
assert.equal(normalized.stateTime, 30, "state timer is bounded");
assert.equal(normalized.speed, 12, "movement speed is bounded");
assert.equal(normalized.hunger, 0, "hunger is bounded");
assert.equal(normalized.energy, 100, "energy is bounded");
assert.equal(normalized.chunkX, 3);
assert.equal(normalized.chunkZ, -2);
assert.equal(normalize({ state: "teleporting" }).state, "roaming", "unknown states migrate safely");
assert.equal(normalize({ x: "not-a-number", z: null }).x, 0, "invalid legacy coordinates receive safe defaults");

const records = Array.from({ length: 300 }, (_, i) => ({
  id: "creature-" + i, species: "meadowgrazer", lastUpdatedAt: i
}));
records.push({ id: "creature-299", species: "meadowgrazer", lastUpdatedAt: 400 });
const limited = context.fpWildlifeStateLimit(records);
assert.equal(limited.length, 256, "saved wildlife state is bounded");
assert.equal(limited.filter(r => r.id === "creature-299").length, 1, "duplicate IDs collapse to one record");
assert.equal(limited.at(-1).lastUpdatedAt, 400, "latest state wins");

assert.equal(context.fpWildlifeChunkKeyAt(0, 0, 60), "0,0");
assert.equal(context.fpWildlifeChunkKeyAt(30, 0, 60), "1,0");
assert.equal(context.fpWildlifeChunkKeyAt(-30, 0, 60), "0,0");
assert.equal(context.fpWildlifeChunkKeyAt(-30.01, 0, 60), "-1,0");

assert.ok(html.includes('["herbivore","small","flying"].includes(c.role)'), "predators can hunt small and flying prey as well as grazers");
assert.ok(html.includes('c.state==="feeding"') && html.includes('c.state==="resting"') && html.includes('c.state==="fleeing"'), "feeding, resting, and fleeing have animation states");
assert.ok(html.includes("rig.wings.rotation.z") && html.includes("rig.legs.length"), "wing and limb animation is integrated");
assert.ok(html.includes("loaded.has(key)") && html.includes("fpWildlifeBuildCreatureFromRecord(record)"), "creatures are removed outside loaded chunks and restored on revisit");
assert.ok(html.includes("fpWildlifePersistPlanet();fpWildlifeSyncChunks()"), "periodic snapshots trigger streamed wildlife reconciliation");
assert.ok(html.includes("FP.ecosystem.creatures=FP.ecosystem.creatures.filter(record=>String(record.id)!==String(creature?.id))"), "defeated individuals are not respawned from stale snapshots");
assert.ok(html.includes("FP.ecosystem.wildlifeVersion=FP_WILDLIFE_STATE_VERSION"), "ecosystem state is versioned");

console.log("Stage 45 wildlife regression tests passed.");
