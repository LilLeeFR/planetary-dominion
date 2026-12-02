const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("index.html", "utf8");
const inlineScripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => match[1].trim())
  .filter(Boolean);
if (!inlineScripts.length) throw new Error("No inline game script found");
for (let i = 0; i < inlineScripts.length; i++) {
  new vm.Script(inlineScripts[i], { filename: `index.html inline script ${i + 1}` });
}
const extractArray = (name) => {
  const match = html.match(new RegExp(`const ${name}\\s*=\\s*(\\[[\\s\\S]*?\\]);`));
  if (!match) throw new Error(`Could not find ${name}`);
  return vm.runInNewContext(`(${match[1]})`);
};
const weapons = extractArray("ARMORY_WEAPONS");
const mods = extractArray("WEAPON_MOD_DEFS");
const unique = new Set(mods.map(mod => mod.id));
if (weapons.length !== 13) throw new Error(`Expected 13 existing weapons; found ${weapons.length}`);
if (mods.length < 10 || unique.size !== mods.length) throw new Error("Weapon modification catalog is incomplete or contains duplicate IDs");
if (!["stabilizer", "capacitor", "cooling"].every(id => unique.has(id))) throw new Error("Legacy attachment IDs were not preserved");
for (const mod of mods) {
  if (!(mod.cost > 0) || typeof mod.compatible !== "function" || !mod.effects) throw new Error(`Invalid modification definition: ${mod.id}`);
}
for (const weapon of weapons) {
  const compatible = mods.filter(mod => mod.compatible(weapon));
  if (compatible.length < 5) throw new Error(`Insufficient compatible attachments for ${weapon.id}`);
}
const requiredEffects = ["accuracy", "damage", "rate", "range", "capacity", "cooling", "heat", "recoil"];
const allEffects = new Set(mods.flatMap(mod => Object.keys(mod.effects)));
for (const effect of requiredEffects) {
  if (!allEffects.has(effect)) throw new Error(`No modification applies the ${effect} stat`);
}
console.log(`Validated ${inlineScripts.length} inline script(s), ${weapons.length} weapons, ${mods.length} unique modifications, and compatibility for every weapon.`);
