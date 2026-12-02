const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("index.html", "utf8");
function assert(ok, message) {
  if (!ok) throw new Error(message);
}
function near(a, b, epsilon = 1e-8) {
  return Math.abs(a - b) <= epsilon;
}
function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  if (start < 0) throw new Error("Missing function " + name);
  const open = source.indexOf("{", start);
  let depth = 0, quote = null, escaped = false, line = false, block = false;
  for (let i = open; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (line) { if (ch === "\n") line = false; continue; }
    if (block) { if (ch === "*" && next === "/") { block = false; i++; } continue; }
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "/" && next === "/") { line = true; i++; continue; }
    if (ch === "/" && next === "*") { block = true; i++; continue; }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    if (ch === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error("Unclosed function " + name);
}

const names = [
  "fpWrapLongitudeRadians", "fpNormalizeSphericalCoordinates",
  "fpSphericalDirection", "fpPoleTransformState", "fpSphericalChunkSeed",
  "fpChunkStateEnsure", "fpChunkStateRemember", "fpChunkStateLimit", "fpDeduplicateChunkLandmarks"
];
const code = names.map(name => extractFunction(html, name)).join("\n");
const context = vm.createContext({ Math, Date, Error });
vm.runInContext(code, context);

const R = 900;
const direction = context.fpSphericalDirection;
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const norm = a => Math.hypot(...a);
const closeDirection = (a, b, label) => {
  assert(norm(a) > .999999 && norm(b) > .999999, label + " directions must be normalized");
  assert(dot(a, b) > 1 - 1e-10, label + " must preserve the exact physical surface direction");
};

const seamA = direction(137, -82, R);
const seamB = direction(137 + Math.PI * 2 * R, -82, R);
closeDirection(seamA, seamB, "Longitude seam");
assert(near(context.fpWrapLongitudeRadians(Math.PI), -Math.PI), "Positive pi must normalize to the shared seam");
assert(near(context.fpWrapLongitudeRadians(-Math.PI * 7), -Math.PI), "Multiple longitude revolutions must normalize safely");

const north = context.fpPoleTransformState(125, Math.PI * R / 2 + 8, .4, 2, 3, R, 1);
closeDirection(direction(125, Math.PI * R / 2 + 8, R), direction(north.x, north.z, R), "North-pole reflection");
assert(near(north.yaw, Math.PI - .4) && near(north.vx, 2) && near(north.vz, -3), "North-pole crossing must preserve heading and tangent velocity");
const south = context.fpPoleTransformState(-80, -Math.PI * R / 2 - 11, 1.2, -4, 5, R, -1);
closeDirection(direction(-80, -Math.PI * R / 2 - 11, R), direction(south.x, south.z, R), "South-pole reflection");
assert(near(south.yaw, Math.PI - 1.2) && near(south.vx, -4) && near(south.vz, -5), "South-pole crossing must preserve heading and tangent velocity");

const normalized = context.fpNormalizeSphericalCoordinates(0, Math.PI * R * 3.5, R);
assert(normalized.lat >= -Math.PI / 2 && normalized.lat <= Math.PI / 2, "Repeated pole crossings must end within valid latitude bounds");
assert(normalized.lon >= -Math.PI && normalized.lon < Math.PI, "Normalized longitude must be bounded");

const seed1 = context.fpSphericalChunkSeed({ seed: 42 }, -7, 13);
const seed2 = context.fpSphericalChunkSeed({ seed: 42 }, -7, 13);
const seed3 = context.fpSphericalChunkSeed({ seed: 42 }, -7, 14);
assert(seed1 === seed2 && seed1 !== seed3, "Chunk decoration seeds must be deterministic and spatially distinct");

const removedNodes = [];
function fakeLandmark(id) {
  const ref = { id };
  const node = {
    userData: { poiRef: ref },
    geometry: { dispose() {} },
    material: { dispose() {} },
    parent: { remove(child) { removedNodes.push(child); } },
    traverse(callback) { callback(this); }
  };
  return { ref, node };
}
const firstLandmark = fakeLandmark("shared-waystone");
const duplicateLandmark = fakeLandmark("shared-waystone");
const fakeChunks = new Map([
  ["0,0", { traverse(callback) { callback(firstLandmark.node); } }],
  ["1,0", { traverse(callback) { callback(duplicateLandmark.node); } }]
]);
const activeObjects = [firstLandmark.ref, duplicateLandmark.ref];
assert(context.fpDeduplicateChunkLandmarks(fakeChunks, activeObjects) === 1, "Overlapping spherical chunks must remove duplicate active landmarks");
assert(activeObjects.length === 1 && activeObjects[0] === firstLandmark.ref && removedNodes[0] === duplicateLandmark.node, "Landmark deduplication must retain one canonical active object and dispose its duplicate");

const explore = {};
let state = context.fpChunkStateEnsure(explore, "planet:-2,4", seed1, 100);
assert(state.visits === 1 && state.seed === seed1 && state.version === 1, "First chunk visit must create a versioned persistent record");
assert(context.fpChunkStateRemember(state, { id: "waystone-a", type: "waystone", claimed: false }), "First landmark insert must be recorded");
assert(!context.fpChunkStateRemember(state, { id: "waystone-a", type: "waystone", claimed: true }), "Reloading a landmark must update, not duplicate, its record");
assert(state.landmarks.length === 1 && state.landmarks[0].claimed, "Landmark discovery/claim state must persist by stable ID");
state = context.fpChunkStateEnsure(explore, "planet:-2,4", seed1, 200);
assert(state.visits === 2 && state.lastVisitedAt === 200 && state.landmarks.length === 1, "Revisiting a chunk must retain its data and update visit metadata");
context.fpChunkStateEnsure(explore, "planet:0,0", 1, 50);
context.fpChunkStateEnsure(explore, "planet:1,0", 2, 300);
const removed = context.fpChunkStateLimit(explore, 2);
assert(removed === 1 && !explore.chunkStates["planet:0,0"], "Chunk-state cap must evict the oldest metadata first");
assert(explore.chunkStates["planet:-2,4"] && explore.chunkStates["planet:1,0"], "Recent chunk records must remain available");

assert(/fpBuildTerrainChunk=function\(p,cx,cz\)[\s\S]*?fpSphericalChunkSeed\(p,cx,cz\)/.test(html), "Spherical terrain chunks must use stable seeded decoration");
assert(/fpEnsureChunksStage43=fpEnsureChunks/.test(html) && /fpChunkStateSync\(\)/.test(html), "Chunk load/unload lifecycle must synchronize persistent chunk state");
assert(/fpDeduplicateChunkLandmarks\(FP\.chunks,FP\.objects\)/.test(html), "Overlapping spherical chunk windows must not duplicate active landmarks");
assert(/surfaceVersion=2/.test(html) && /chunkStateVersion=1/.test(html), "Spherical terrain persistence version must be written without discarding legacy save fields");
assert(/fpGlobeCoordinates\(x,z,p\)[\s\S]*?fpNormalizeSphericalCoordinates\(x,z,fpGlobeRadius\(p\)\)/.test(html), "Live globe projection must use the tested coordinate normalization");
assert(/k==="x"\|\|k\.endsWith\("X"\)/.test(html), "Creature x coordinates must shift eastward when the chart reflects across a pole");

console.log("Spherical terrain tests passed: longitude seam continuity, north/south pole equivalence, multi-pole normalization, stable chunk seeds, persistent chunk/landmark records, revisit metadata, and bounded chunk-state storage.");
