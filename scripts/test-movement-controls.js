const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("index.html", "utf8");
function assert(ok, message) {
  if (!ok) throw new Error(message);
}
function near(actual, expected, epsilon = 1e-6) {
  return Math.abs(actual - expected) <= epsilon;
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

const names = ["fpMovementInputVector", "fpResolveFootCollision", "fpCanJump"];
const functions = names.map(name => extractFunction(html, name)).join("\n");
const context = vm.createContext({ Math });
vm.runInContext(functions, context);
const vector = context.fpMovementInputVector;
const collide = context.fpResolveFootCollision;
const canJump = context.fpCanJump;

let v = vector(1, 0, 0);
assert(near(v.x, 0) && near(v.z, -1), "Forward input must follow camera heading");
v = vector(0, 1, 0);
assert(near(v.x, 1) && near(v.z, 0), "Strafe input must be perpendicular to forward");
v = vector(1, 1, 0);
assert(near(Math.hypot(v.x, v.z), 1), "Diagonal movement must be normalized");
v = vector(1, 0, Math.PI / 2);
assert(near(v.x, -1) && near(v.z, 0), "Movement vector must rotate with camera yaw");

let result = collide(5, 5, [], 0);
assert(near(result.x, 5) && near(result.z, 5) && !result.blocked, "Open terrain must not alter movement");
result = collide(1.5, 0, [{ type: "building", x: 0, z: 0, r: 1 }], 0);
assert(result.blocked && Math.hypot(result.x, result.z) >= 1.66, "Building collision must keep the player outside its collision radius");
result = collide(.5, .5, [{ type: "waystone", x: 0, z: 0, r: 1 }], 0);
assert(result.blocked && Math.hypot(result.x, result.z) >= 1.54, "Waystone collision must resolve overlap, including near-center contact");
result = collide(0, 0, [{ type: "poi", x: 0, z: 0, r: 8 }, { type: "deposit", x: 0, z: 0, r: 5 }], 0);
assert(!result.blocked && near(result.x, 0) && near(result.z, 0), "Non-solid points of interest and deposits must not block walking");

assert(canJump(true, 0, .14), "Grounded player with buffered jump must jump");
assert(canJump(false, .08, .14), "Coyote-time window must allow a buffered jump");
assert(!canJump(false, 0, .14), "Airborne player must not receive a second jump");
assert(!canJump(true, .08, 0), "No jump may occur without a jump input buffer");

assert(/grounded:false,coyoteTime:0,jumpBuffer:0/.test(html), "Grounded and buffered-jump state must be initialized");
assert(/fpResolveFootCollision\(nx,nz,FP\.objects,FP\.yaw\)/.test(html), "On-foot movement must use the collision resolver");
assert(/lostpointercapture.*FP\.run=false/.test(html), "Touch sprint must stop when pointer capture is lost");
assert(/FP\.run=false;FP\.scan\.active=false/.test(html), "Controller disconnect must clear held movement actions");

console.log("Movement controls passed: directional vectors, diagonal normalization, obstacle collision, non-solid objects, grounded/coyote jumping, and input-release safeguards.");
