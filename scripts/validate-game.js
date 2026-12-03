const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("index.html", "utf8");
const inlineScripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1].trim())
  .filter(Boolean);
if (!inlineScripts.length) throw new Error("No inline game script found");
for (let i = 0; i < inlineScripts.length; i++) {
  new vm.Script(inlineScripts[i], { filename: "index.html inline script " + (i + 1) });
}
const extractArray = (name) => {
  const match = html.match(new RegExp("const " + name + "\\s*=\\s*(\\[[\\s\\S]*?\\]);"));
  if (!match) throw new Error("Could not find " + name);
  return vm.runInNewContext("(" + match[1] + ")");
};
const weapons = extractArray("ARMORY_WEAPONS");
const mods = extractArray("WEAPON_MOD_DEFS");
const unique = new Set(mods.map(mod => mod.id));
if (weapons.length !== 13) throw new Error("Expected 13 existing weapons; found " + weapons.length);
if (mods.length < 10 || unique.size !== mods.length) throw new Error("Weapon modification catalog is incomplete or contains duplicate IDs");
if (!["stabilizer", "capacitor", "cooling"].every(id => unique.has(id))) throw new Error("Legacy attachment IDs were not preserved");
for (const mod of mods) {
  if (!(mod.cost > 0) || typeof mod.compatible !== "function" || !mod.effects) throw new Error("Invalid modification definition: " + mod.id);
}
for (const weapon of weapons) {
  const compatible = mods.filter(mod => mod.compatible(weapon));
  if (compatible.length < 5) throw new Error("Insufficient compatible attachments for " + weapon.id);
}
const categories = mods.map(mod => mod.category.toLowerCase()).join(" ");
for (const category of ["optics", "barrel", "muzzle", "magazine", "grip", "stock"]) {
  if (!categories.includes(category)) throw new Error("Missing modification category: " + category);
}
const requiredEffects = ["accuracy", "damage", "rate", "range", "capacity", "cooling", "heat", "recoil"];
const allEffects = new Set(mods.flatMap(mod => Object.keys(mod.effects)));
for (const effect of requiredEffects) {
  if (!allEffects.has(effect)) throw new Error("No modification applies the " + effect + " stat");
}
for (const required of ["weaponStatsFor", "loadoutRequestModAction", "loadoutCompleteModAction", "loadoutSelectModWeapon", "firePlanetWeapon", "armoryTick"]) {
  if (!html.includes(required)) throw new Error("Missing integrated weapon modification behavior: " + required);
}
if (!html.includes("dir.addScaledVector(right") || !html.includes("w.recoilMultiplier")) {
  throw new Error("Weapon accuracy spread or recoil effects are not connected to firing");
}

const vehicleIds = ["rover", "buggy", "armored", "hover"];
const vehicleCostsMatch = html.match(/const VEHICLE_RESEARCH_COSTS\s*=\s*(\{[\s\S]*?\});/);
if (!vehicleCostsMatch) throw new Error("Vehicle Garage research prices are missing");
const vehicleCosts = vm.runInNewContext("(" + vehicleCostsMatch[1] + ")");
for (const id of vehicleIds) {
  if (!html.includes(id + ":{name:") && !html.includes(id + ":{ name:")) throw new Error("Missing vehicle definition: " + id);
  if (!(vehicleCosts[id] > 0)) throw new Error("Missing positive Garage unlock price for " + id);
}
for (const required of ["ensureVehicleGarage", "loadoutRequestVehiclePurchase", "loadoutCompleteVehiclePurchase", "loadoutSelectVehicle", "vehicleResearchCost"]) {
  if (!html.includes(required)) throw new Error("Missing Garage progression behavior: " + required);
}
for (const required of ["S.vehicleGarage.unlocked", "Number(prior.version||0)<1", "techLevel(VEHICLE_DEFS[id].tech)", "S.mil-=cost", "S.explorationGarageSelection!==id"]) {
  if (!html.includes(required)) throw new Error("Missing Garage save, migration, purchase, or spawn safeguard: " + required);
}
if (html.includes('["PLANETARY VEHICLES","vehicles"')) throw new Error("Legacy vehicle technology purchases must not remain visible alongside Garage prices");
if (html.includes(String.fromCharCode(92) + "n.ld-vehicle-visual")) throw new Error("Vehicle Garage stylesheet contains an escaped newline instead of a CSS line break");
if (!html.includes("pendingVehiclePurchase={id,cost}") || !html.includes("loadoutCompleteVehiclePurchase(true)")) {
  throw new Error("Vehicle purchase confirmation flow is incomplete");
}

for (const required of ["deploymentLocationCatalog", "renderDeploymentMap", "selectDeploymentLocation", "confirmDeploymentLocation", "closeDeploymentMap", "deploymentMapOpen", "pendingDeploymentTarget"]) {
  if (!html.includes(required)) throw new Error("Missing Stage 40 deployment map behavior: " + required);
}
// Continuous zoom entry deliberately removes the separate loadout Deploy button.
if (!html.includes("fpCanEnterExploration(curP,S?.ship))enterFirstPerson()") ||
    !html.includes('onclick="confirmDeploymentLocation()"') ||
    html.includes('onclick="deployExplorationFromLoadout()"')) {
  throw new Error("Continuous zoom entry, optional map confirmation, or no-Deploy loadout behavior is not wired");
}
if (!html.includes("deploymentApproved") || !html.includes("discoveredWaystones")) throw new Error("Deployment destinations must respect saved discovery and POI approval data");
if (!html.includes('new Set(["res","habitat","clay"') || !html.includes('if(deploymentMapOpen){closeDeploymentMap();return}')) throw new Error("Residence/habitat deployment access or Escape-to-loadout behavior is missing");
if (!html.includes("deploymentMapOpen?deploymentMap") || !html.includes("deploymentMapOpen||menuOpen")) throw new Error("Deployment map controller focus/back integration is missing");

for (const required of [
  "deploymentDefaultLocationId", "restoreDeploymentEquipment", "lastPositionSavedAt",
  "S.armory.activeSlot", "fpSavePosition(false)", "fpRestoreRemains(p);fpRestoreVehicle()"
]) {
  if (!html.includes(required)) throw new Error("Missing Stage 41 complete-deployment restoration: " + required);
}
if (!html.includes('saved:"LAST SAVED POSITION"') || !html.includes('find(x=>x.type==="saved")?.id||list.find(x=>x.type==="center")?.id')) {
  throw new Error("Returning-player saved-position default or first-time City Center default is missing");
}
if (!html.includes("spawnPitch") || !html.includes("pendingDeploymentTarget.pitch")) {
  throw new Error("Saved deployment camera orientation is not restored");
}


for (const required of [
  "FP_RETURN_HOLD_SECONDS=1.5", "fpReturnHoldStart", "fpReturnHoldStop",
  "fpReturnHoldUpdate(dt)", "exitFirstPerson(nearest.object.id,true)",
  "Controller B cannot leave exploration", "Escape cannot end planetary exploration",
  "Tab cannot leave planetary exploration", "fpReturnButton.addEventListener(\"pointerdown\""
]) {
  if (!html.includes(required)) throw new Error("Missing Stage 42 physical-return restriction: " + required);
}
if (html.split("exitFirstPerson(").length-1!==2) {
  throw new Error("A remote or single-press exitFirstPerson call remains");
}
if (html.includes('add("Return to orbital view<small>Esc</small>",exitFirstPerson)')) {
  throw new Error("A remote return button remains in the exploration toolbar");
}

console.log("Validated " + inlineScripts.length + " inline script(s), " + weapons.length + " weapons, " + mods.length + " modifications, four priced vehicles, Garage purchase/save migration, and selected-vehicle deployment safeguards.");
