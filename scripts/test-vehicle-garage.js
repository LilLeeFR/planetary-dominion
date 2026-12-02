const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");

function extractDeclaration(source, prefix) {
  const start = source.indexOf(prefix);
  if (start < 0) throw new Error("Missing declaration: " + prefix);
  const open = source.indexOf("{", start);
  let depth = 0, quote = null, escaped = false;
  for (let i = open; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    if (ch === "}" && --depth === 0) return source.slice(start, i + 1) + ";";
  }
  throw new Error("Unclosed declaration: " + prefix);
}

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  if (start < 0) throw new Error("Missing function: " + name);
  const open = source.indexOf("{", start);
  let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = open; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (lineComment) { if (ch === "\n") lineComment = false; continue; }
    if (blockComment) { if (ch === "*" && next === "/") { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "/" && next === "/") { lineComment = true; i++; continue; }
    if (ch === "/" && next === "*") { blockComment = true; i++; continue; }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    if (ch === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error("Unclosed function: " + name);
}

const declarations = [
  extractDeclaration(html, "const VEHICLE_DEFS="),
  extractDeclaration(html, "const VEHICLE_RESEARCH_COSTS=")
];
const functions = [
  "ensureVehicleGarage",
  "vehicleUnlocked",
  "vehicleResearchCost",
  "loadoutRequestVehiclePurchase",
  "loadoutCompleteVehiclePurchase",
  "loadoutSelectVehicle"
].map(name => extractFunction(html, name));

const events = [];
const context = {
  S: null,
  say: message => events.push(["say", message]),
  renderExplorationLoadout: tab => events.push(["render", tab]),
  save: () => events.push(["save"]),
  hud: () => events.push(["hud"]),
  techLevel: key => Math.max(0, Number(context.S?.techLevels?.[key] || 0), context.S?.done?.[key] ? 1 : 0)
};
vm.createContext(context);
vm.runInContext(declarations.join("\n") + "\nlet pendingVehiclePurchase=null;\n" + functions.join("\n"), context);

function assert(condition, message) { if (!condition) throw new Error(message); }
function reset(state) { context.S = state; events.length = 0; }

reset({ mil: 100, techLevels: {}, exploration: {} });
context.ensureVehicleGarage();
assert(context.S.vehicleGarage.unlocked.length === 0, "New saves should not receive free vehicles.");
context.loadoutRequestVehiclePurchase("rover");
assert(context.S.vehicleGarage.unlocked.length === 0, "Insufficient balance must not unlock a vehicle.");
assert(!events.some(e => e[0] === "save"), "Insufficient balance must not save a purchase.");

reset({ mil: 120, techLevels: {}, exploration: {} });
context.loadoutRequestVehiclePurchase("rover");
assert(events.some(e => e[0] === "render" && e[1] === "garage"), "Affordable purchase should open confirmation in Garage.");
context.loadoutCompleteVehiclePurchase(false);
assert(context.S.mil === 120 && !context.vehicleUnlocked("rover"), "Cancelling must not charge or unlock.");

context.loadoutRequestVehiclePurchase("rover");
context.S.mil = 119;
context.loadoutCompleteVehiclePurchase(true);
assert(context.S.mil === 119 && !context.vehicleUnlocked("rover"), "Balance recheck must reject a now-unaffordable purchase.");

context.S.mil = 120;
context.loadoutRequestVehiclePurchase("rover");
context.loadoutCompleteVehiclePurchase(true);
assert(context.S.mil === 0, "Purchase must deduct the exact cost once.");
assert(context.vehicleUnlocked("rover"), "Purchased vehicle must be owned.");
assert(context.S.explorationGarageSelection === "rover", "Purchased vehicle must become selected.");
assert(events.some(e => e[0] === "save"), "Successful purchase must persist.");
context.loadoutRequestVehiclePurchase("rover");
assert(context.S.mil === 0, "Duplicate purchase must not charge again.");

context.loadoutSelectVehicle("buggy");
assert(context.S.explorationGarageSelection === "rover", "Locked vehicle must not become selected.");
context.loadoutSelectVehicle("rover");
assert(context.S.explorationGarageSelection === "rover", "Owned vehicle can be selected.");

reset({
  mil: 0,
  techLevels: { vehicle_rover: 1, vehicle_buggy: 1 },
  explorationGarageSelection: "hover",
  exploration: { "0": { vehicle: { type: "armored", x: 2, z: 3, health: 90, cargo: {} } } }
});
context.ensureVehicleGarage();
const migrated = context.S.vehicleGarage.unlocked.slice().sort();
assert(JSON.stringify(migrated) === JSON.stringify(["armored", "buggy", "hover", "rover"]), "Legacy researched, selected, and parked vehicles must all migrate.");
assert(context.S.explorationGarageSelection === "hover", "Legacy selection must be preserved.");

console.log("Vehicle Garage tests passed: affordability, cancellation, balance recheck, exact deduction, duplicate protection, selection, and legacy-save migration.");
