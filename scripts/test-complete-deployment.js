const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  if (start < 0) throw new Error("Missing function: " + name);
  const open = source.indexOf("{", start);
  let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = open; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (lineComment) { if (ch === "\n") lineComment = false; continue; }
    if (blockComment) { if (ch === "*" && next === "/") { blockComment = false; i++; } continue; }
    if (quote) { if (escaped) escaped = false; else if (ch === "\\") escaped = true; else if (ch === quote) quote = null; continue; }
    if (ch === "/" && next === "/") { lineComment = true; i++; continue; }
    if (ch === "/" && next === "*") { blockComment = true; i++; continue; }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    if (ch === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error("Unclosed function: " + name);
}
function assert(ok, message) { if (!ok) throw new Error(message); }

class Vec3 {
  constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this}
  clone(){return new Vec3(this.x,this.y,this.z)}
  normalize(){const n=Math.hypot(this.x,this.y,this.z)||1;this.x/=n;this.y/=n;this.z/=n;return this}
  dot(v){return this.x*v.x+this.y*v.y+this.z*v.z}
  sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this}
  multiplyScalar(n){this.x*=n;this.y*=n;this.z*=n;return this}
  lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}
  cross(v){const x=this.y*v.z-this.z*v.y,y=this.z*v.x-this.x*v.z,z=this.x*v.y-this.y*v.x;this.x=x;this.y=y;this.z=z;return this}
}
const baseState = {
  ship:{location:0,transit:false},
  blds:[
    {id:1,t:"center",x:0,y:0,z:1},
    {id:2,t:"iron",x:.2,y:0,z:.98,owner:"player"},
    {id:3,t:"decorative",x:.1,y:0,z:.99,owner:"player"},
    {id:4,t:"res",x:.15,y:0,z:.98,owner:"player"},
    {id:5,t:"habitat",x:.18,y:0,z:.97,owner:"player"}
  ],
  exploration:{"0":{
    x:27.25,z:-12.5,yaw:1.2,pitch:-.18,lastPositionSavedAt:1234,
    discovered:["0,0","1,0"],discoveredWaystones:["stone-known"],
    discoveredLocations:[
      {id:"stone-known",type:"waystone",name:"Known Waystone",x:20,z:10},
      {id:"stone-hidden",type:"waystone",name:"Hidden Waystone",x:80,z:80},
      {id:"poi-approved",type:"poi",name:"Approved Landing Site",x:12,z:14,deploymentApproved:true},
      {id:"poi-unapproved",type:"poi",name:"Unapproved Site",x:30,z:30,deploymentApproved:false}
    ]
  }}
};
const common = {
  T:{Vector3:Vec3},curP:{id:0,r:10,owner:"player"},S:baseState,
  B:{center:{n:"City Center"},iron:{n:"Iron Mine"},res:{n:"Worker Residence"},habitat:{n:"Planetary Habitat"}},
  fpIsReturnBuilding:b=>new Set(["res","habitat","clay","copper","iron","oil","nickel","uranium","coal","port","lab","researchCenter","university","academy","ministry","technologyFair","secretLab"]).has(b.t)
};
const catalogContext={...common};vm.createContext(catalogContext);
vm.runInContext([
  extractFunction(html,"deploymentProjectColonyPoint"),
  extractFunction(html,"deploymentLocationCatalog"),
  extractFunction(html,"deploymentDefaultLocationId")
].join("\n"),catalogContext);
const locations=vm.runInContext("deploymentLocationCatalog()",catalogContext);
const ids=new Set(locations.map(x=>x.id));
assert(ids.has("last-position-0"),"Returning players must receive a Last Saved Position destination.");
const saved=locations.find(x=>x.id==="last-position-0");
assert(saved.spawnX===27.25&&saved.spawnZ===-12.5,"Saved destination must use the exact saved player coordinates.");
assert(saved.spawnYaw===1.2&&saved.spawnPitch===-.18,"Saved destination must retain saved heading and pitch.");
assert(vm.runInContext("deploymentDefaultLocationId(deploymentLocationCatalog())",catalogContext)==="last-position-0","Returning players must default to their saved position.");
assert(ids.has("city-center-0"),"Owned City Center must remain available.");
assert(ids.has("pioneer-return-0"),"Landed Pioneer must remain available.");
assert(ids.has("stone-known")&&!ids.has("stone-hidden"),"Only discovered waystones may appear.");
assert(ids.has("poi-approved")&&!ids.has("poi-unapproved"),"Only approved POIs may appear.");
assert(ids.has("colony-building-2")&&ids.has("colony-building-4")&&ids.has("colony-building-5"),"Owned facilities, worker residences, and habitats must remain available.");
assert(!ids.has("colony-building-3"),"Invalid decorative building must not become a deployment target.");

const firstTime={...common,S:{...baseState,exploration:{"0":{discovered:[],discoveredLocations:[]}}}};
vm.createContext(firstTime);
vm.runInContext([
  extractFunction(html,"deploymentProjectColonyPoint"),
  extractFunction(html,"deploymentLocationCatalog"),
  extractFunction(html,"deploymentDefaultLocationId")
].join("\n"),firstTime);
assert(vm.runInContext("deploymentDefaultLocationId(deploymentLocationCatalog())",firstTime)==="city-center-0","First-time deployment must default to the City Center, not the Pioneer or a random point.");

const equipmentContext={
  S:{armory:{primary:"ionRepeater",sidearm:"burstPistol",activeSlot:"sidearm",attachments:{ionRepeater:["stabilizer","longBarrel"],burstPistol:["reflexOptic"]}},explorationGarageSelection:"hover",vehicleGarage:{unlocked:["rover","hover"]}},
  FPW:{active:"primary"},FP:{},
  ensureArmory(){},syncWeaponUnlocks(){},ensureVehicleGarage(){}
};
vm.createContext(equipmentContext);
vm.runInContext(extractFunction(html,"restoreDeploymentEquipment"),equipmentContext);
const restored=vm.runInContext("restoreDeploymentEquipment()",equipmentContext);
assert(restored.activeSlot==="sidearm"&&equipmentContext.FPW.active==="sidearm","Deployment must restore the selected active weapon slot.");
assert(restored.primary==="ionRepeater"&&restored.sidearm==="burstPistol","Deployment must preserve both selected weapon IDs.");
assert(restored.attachments.ionRepeater.includes("longBarrel")&&restored.attachments.burstPistol.includes("reflexOptic"),"Deployment must preserve installed weapon modifications.");
assert(restored.selectedVehicle==="hover"&&equipmentContext.FP.selectedVehicleId==="hover"&&restored.unlockedVehicles.includes("hover"),"Deployment must preserve the selected owned Garage vehicle.");

const saveContext={
  S:{exploration:{}},curP:{id:7},
  FP:{x:44.5,z:-9.25,yaw:2.1,pitch:-.3,survival:{health:82,oxygen:76,thermal:94,radiationDose:2},explore:{discovered:["2,3"],claimedPOIs:["cache-1"],discoveredWaystones:["stone-2"],discoveredLocations:[{id:"poi-2"}],scannedSpecies:["species-a"],scannedCreatures:["creature-a"],remains:[{id:"remains-a"}],vehicle:{type:"rover",x:48,z:-4,cargo:{iron:12},health:90}}},
  save(){throw new Error("saveNow=false must not recursively call save")}
};
vm.createContext(saveContext);
vm.runInContext(extractFunction(html,"fpSavePosition"),saveContext);
vm.runInContext("fpSavePosition(false)",saveContext);
const snap=saveContext.S.exploration["7"];
assert(snap.x===44.5&&snap.z===-9.25&&snap.yaw===2.1&&snap.pitch===-.3,"Save snapshot must preserve player position and orientation.");
assert(snap.discovered.includes("2,3")&&snap.claimedPOIs.includes("cache-1")&&snap.discoveredWaystones.includes("stone-2"),"Save snapshot must preserve discoveries and claimed POIs.");
assert(snap.vehicle.type==="rover"&&snap.vehicle.cargo.iron===12&&snap.vehicle.health===90,"Save snapshot must preserve parked vehicle position, cargo, and health.");
assert(snap.survival.health===82&&snap.scannedCreatures.includes("creature-a")&&snap.remains[0].id==="remains-a","Save snapshot must preserve survival, biological progress, and remains.");

const confirmContext={
  deploymentMapOpen:true,explorationLoadoutOpen:true,view:"pl",curP:{id:0},trans:false,FP:{active:false},
  deploymentMapSelectedId:"last-position-0",deploymentMap:{classList:{remove(){}}},
  pan:{style:{display:"block"},classList:{remove(){},add(){}}},equipmentPauseActive:true,
  deploymentLocationCatalog:()=>[{id:"last-position-0",type:"saved",spawnX:27.25,spawnZ:-12.5,spawnYaw:1.2,spawnPitch:-.18}],
  say(){},equipmentPanel(){},enterFirstPerson(){confirmContext.entered=true;confirmContext.handoff=confirmContext.pendingDeploymentTarget;confirmContext.FP.active=true}
};
vm.createContext(confirmContext);
vm.runInContext(extractFunction(html,"confirmDeploymentLocation"),confirmContext);
vm.runInContext("confirmDeploymentLocation()",confirmContext);
assert(confirmContext.entered&&confirmContext.handoff.x===27.25&&confirmContext.handoff.z===-12.5,"Explicit confirmation must pass the saved location to the first-person entry path.");
assert(confirmContext.handoff.yaw===1.2&&confirmContext.handoff.pitch===-.18,"Explicit confirmation must pass saved orientation as well as coordinates.");

assert(html.includes('if(FP?.active&&typeof fpSavePosition==="function")fpSavePosition(false);'),"Every save/autosave must snapshot the live exploration position before serialization.");
assert(html.includes("restoreDeploymentEquipment();buildWeaponModel();"),"First-person entry must restore saved weapons, mods, active slot, and selected Garage vehicle before building the weapon model.");
assert(html.includes("fpSpawnCreatures(p);fpRestoreRemains(p);fpRestoreVehicle();"),"Deployment must rebuild saved wildlife, remains, and parked vehicles.");
assert(html.includes('S.armory.activeSlot=S.armory.activeSlot==="sidearm"?"sidearm":"primary"'),"Legacy armory saves must migrate safely to a valid active weapon slot.");
assert(html.includes("FP.pitch=Number(pendingDeploymentTarget.pitch)||0"),"Deployment must restore saved camera pitch.");

console.log("Stage 41 complete-deployment tests passed: saved-position default, first-time City Center default, explicit destination override, saved orientation, weapon/mod/active-slot restoration, selected Garage vehicle, live position autosave, discoveries, survival, biological records, and parked vehicle state.");
