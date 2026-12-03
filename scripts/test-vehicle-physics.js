const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(Boolean);
assert.ok(scripts.length, "game inline script exists");
for (let i = 0; i < scripts.length; i++) new vm.Script(scripts[i], { filename: "index.html inline script " + (i + 1) });

for (const token of [
  "function fpVehicleClamp", "function fpVehicleNormalizeRecord", "function fpVehicleSetLights",
  "function fpVehicleToggleLights", "function fpVehicleRepair", "function fpVehiclePersist",
  "function fpVehicleMoveToward", "function fpVehiclePhysicsUpdate", "fpVehicleTouchControls",
  "fpVehicleHoldControl(fpDriveThrottleButton", "fpVehicleHoldControl(fpDriveBrakeButton",
  "fpVehicleLightsButton.addEventListener", "function fpVehicleRepair",
  "w.userData.localX=x", "w.userData.localZ=z", "w.userData.baseY=y",
  "wheel.userData.strut", "wheel.userData.terrainHeight", "record.odometer",
  "record.engineTemperature", "record.disabled", "record.lastPhysicsSavedAt",
  "fpVehiclePersist(v,true)", "10 iron and 5 alloy", "fpSurfaceDistance(o.x,o.z,nx,nz,curP)"
]) assert.ok(html.includes(token), "missing Stage 46 integration: " + token);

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
  VEHICLE_DEFS: {
    rover: { durability: 180, storage: 42 },
    buggy: { durability: 95, storage: 18 }
  },
  explorationUpgradeLevel: () => 0,
  Math, Number, Object
});
vm.runInContext([
  extractFunction("fpVehicleClamp"),
  extractFunction("fpVehicleNormalizeRecord"),
  extractFunction("fpVehicleMoveToward")
].join("\n"), context);

assert.equal(context.fpVehicleClamp(120, 0, 100), 100);
assert.equal(context.fpVehicleClamp(-5, 0, 100), 0);
assert.equal(context.fpVehicleClamp("invalid", 0, 100), 0);
assert.equal(context.fpVehicleMoveToward(2, 10, 3), 5);
assert.equal(context.fpVehicleMoveToward(10, 2, 3), 7);

const legacy = { type: "rover", x: 10, z: -4, yaw: 1.2, health: 90, cargo: { iron: 30, copper: 30, invalid: "bad" } };
context.fpVehicleNormalizeRecord(legacy);
assert.equal(legacy.version, 2, "legacy parked vehicle receives current record version");
assert.equal(legacy.health, 90, "legacy health is retained");
assert.equal(legacy.maxHealth, 180);
assert.equal(Object.values(legacy.cargo).reduce((a, b) => a + b, 0), 42, "legacy cargo is clamped to vehicle storage");
assert.equal(legacy.lights, true, "legacy vehicles receive headlights enabled by default");
assert.equal(legacy.odometer, 0);
assert.equal(legacy.disabled, false);
assert.equal(legacy.damage, 50, "legacy damage is derived from remaining integrity");
assert.equal(legacy.engineTemperature, 20, "legacy vehicle receives a safe engine temperature default");

const wreck = { type: "buggy", health: 0, maxHealth: 95, cargo: { iron: 9 } };
context.fpVehicleNormalizeRecord(wreck);
assert.equal(wreck.disabled, true, "zero integrity restores as disabled");
assert.equal(wreck.cargo.iron, 9, "cargo survives disabled state");

const overCapacity = { type: "buggy", health: 95, maxHealth: 95, cargo: { iron: 30, copper: 30 } };
context.fpVehicleNormalizeRecord(overCapacity);
assert.equal(Object.values(overCapacity.cargo).reduce((a, b) => a + b, 0), 18, "cargo cannot exceed vehicle capacity");

assert.ok(html.includes("const braking=brake>0||opposing"), "opposite throttle and brake inputs decelerate before reversing");
assert.ok(html.includes('v.speed=fpVehicleMoveToward(v.speed,target,def.accel*vehicleResearchSpeedMultiplier(techLevel("vehicleEngineering"))*dt)'), "acceleration is rate limited and responds to Vehicle Engineering research");
assert.ok(html.includes("v.speed*=Math.exp(-dt*(def.hover?1.05:1.55))"), "coasting drag is simulated");
assert.ok(html.includes("FP.vehicleYaw+=turn*def.turn"), "steering responds to vehicle speed and grip");
assert.ok(html.includes("const grade=(nextGround-oldGround)/travel"), "terrain grade is sampled");
assert.ok(html.includes("if(wet&&!def.hover)traction*=.42"), "wheeled traction is reduced in water");
assert.ok(html.includes("v.health=Math.max(0,v.health-damage)"), "collision damage reduces vehicle integrity");
assert.ok(html.includes("v.record.odometer=(Number(v.record.odometer)||0)+moved"), "travel distance is recorded");
assert.ok(html.includes("v.record.engineTemperature=v.engineTemperature"), "engine state is saved");
assert.ok(html.includes("lamp.visible=v.lights"), "headlight state controls actual lamps");
assert.ok(html.includes("S.inv.iron-=10;S.inv.alloy-=5"), "repair consumes resources");
assert.ok(html.includes("fpVehicleTouchControls(true)") && html.includes("fpVehicleTouchControls(false)"), "touch driving controls are only visible while driving");
assert.ok(html.includes("fpVehiclePersist(v,true);FP.vehicle=null"), "exiting saves vehicle state before parking");
assert.ok(html.includes("fpVehiclePhysicsUpdate(v,dt,forward,side)"), "main exploration loop uses the new vehicle physics");
assert.ok(html.includes("fpVehicleRepair()"), "repair is accessible from the vehicle panel");
console.log("Stage 46 vehicle physics and persistence regression tests passed.");
