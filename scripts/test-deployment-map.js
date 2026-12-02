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
const context = {
  T:{Vector3:Vec3},
  curP:{id:0,r:10,owner:"player"},
  S:{
    ship:{location:0,transit:false},
    blds:[
      {id:1,t:"center",x:0,y:0,z:1},
      {id:2,t:"iron",x:.2,y:0,z:.98,owner:"player"},
      {id:3,t:"decorative",x:.1,y:0,z:.99,owner:"player"},
      {id:4,t:"res",x:.15,y:0,z:.98,owner:"player"},
      {id:5,t:"habitat",x:.18,y:0,z:.97,owner:"player"}
    ],
    exploration:{"0":{
      discovered:["0,0","1,0"],
      discoveredWaystones:["stone-known"],
      discoveredLocations:[
        {id:"stone-known",type:"waystone",name:"Known Waystone",x:20,z:10},
        {id:"stone-hidden",type:"waystone",name:"Hidden Waystone",x:80,z:80},
        {id:"poi-approved",type:"poi",name:"Approved Landing Site",x:12,z:14,deploymentApproved:true},
        {id:"poi-unapproved",type:"poi",name:"Unapproved Site",x:30,z:30,deploymentApproved:false}
      ]
    }}
  },
  B:{center:{n:"City Center"},iron:{n:"Iron Mine"},res:{n:"Worker Residence"},habitat:{n:"Planetary Habitat"}},
  fpIsReturnBuilding:b=>new Set(["res","habitat","clay","copper","iron","oil","nickel","uranium","coal","port","lab","researchCenter","university","academy","ministry","technologyFair","secretLab"]).has(b.t)
};
vm.createContext(context);
vm.runInContext([
  extractFunction(html,"deploymentProjectColonyPoint"),
  extractFunction(html,"deploymentLocationCatalog")
].join("\n"),context);
const locations=vm.runInContext("deploymentLocationCatalog()",context);
const ids=new Set(locations.map(x=>x.id));
function assert(ok,msg){if(!ok)throw new Error(msg)}
assert(ids.has("city-center-0"),"Owned colony City Center must be an available destination.");
assert(ids.has("colony-building-2"),"Owned valid facility must be available.");
assert(ids.has("colony-building-4"),"Owned worker residence / house must be available.");
assert(ids.has("colony-building-5"),"Owned habitat must be available.");
assert(ids.has("pioneer-return-0"),"Landed Pioneer must be available.");
assert(ids.has("stone-known"),"Discovered waystone must be available.");
assert(!ids.has("stone-hidden"),"Undiscovered waystone must never be shown.");
assert(ids.has("poi-approved"),"Approved discovered POI must be available.");
assert(!ids.has("poi-unapproved"),"Unapproved POI must not be shown.");
assert(!ids.has("colony-building-3"),"Non-return / invalid building must not be shown.");
assert(locations.every(x=>Number.isFinite(x.spawnX)&&Number.isFinite(x.spawnZ)),"Every option must have a safe spawn offset.");
assert(html.includes('onclick="confirmDeploymentLocation()"'),"Confirmation button must be wired.");
assert(html.includes('onclick="closeDeploymentMap()"'),"Back/cancel controls must be wired.");
assert(html.includes('if(deploymentMapOpen){closeDeploymentMap();return}'),"Escape must return from the map to the loadout without exiting preparation.");
assert(html.includes("deploymentMapOpen?deploymentMap"),"Controller focus must target the deployment map.");
assert(html.includes("return deploymentMapOpen||menuOpen||pan.style.display"),"Deployment map must participate in controller overlay handling.");
const deploy=extractFunction(html,"deployExplorationFromLoadout");
const confirm=extractFunction(html,"confirmDeploymentLocation");
assert(!deploy.includes("enterFirstPerson()"),"Opening the map must not start exploration.");
assert(deploy.includes("deploymentMapOpen=true")&&deploy.includes("renderDeploymentMap()"),"Deploy must open the map and render choices.");
assert(confirm.includes("deploymentLocationCatalog()")&&confirm.includes("enterFirstPerson()"),"Only a freshly validated explicit confirmation may begin deployment.");
assert(confirm.indexOf("deploymentLocationCatalog()")<confirm.indexOf("enterFirstPerson()"),"Destination must be revalidated before deployment.");
assert(html.includes("if(pendingDeploymentTarget){FP.x="),"Confirmed destination must be passed to the first-person spawn handoff.");
assert(html.includes("deploymentApproved:!!(o.data?.deploymentPoint||o.data?.approvedDeployment||o.data?.returnPoint)"),"POI approval must be persisted with discovered map records.");
console.log("Stage 40 deployment-map tests passed: valid destination catalog, hidden-location filtering, approval filtering, spawn offsets, map opening without deployment, explicit confirmation, controller focus, and target handoff.");
