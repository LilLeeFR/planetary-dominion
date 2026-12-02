const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const html=fs.readFileSync("index.html","utf8");
const scripts=html.split("<script").slice(1).map(part=>part.slice(part.indexOf(">")+1).split("</script>")[0]).filter(code=>code.trim());
assert.ok(scripts.length,"game inline script exists");
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:"index.html inline script "+(i+1)});
function extractFunction(name){
 const start=html.indexOf("function "+name+"(");assert.notEqual(start,-1,"function exists: "+name);
 const open=html.indexOf("{",start);let depth=0,quote=null,escaped=false,lineComment=false,blockComment=false;
 for(let i=open;i<html.length;i++){
  const ch=html[i],next=html[i+1];
  if(lineComment){if(ch==="\n")lineComment=false;continue}
  if(blockComment){if(ch==="*"&&next==="/"){blockComment=false;i++}continue}
  if(quote){if(escaped)escaped=false;else if(ch.charCodeAt(0)===92)escaped=true;else if(ch===quote)quote=null;continue}
  if(ch==="/"&&next==="/"){lineComment=true;i++;continue}
  if(ch==="/"&&next==="*"){blockComment=true;i++;continue}
  if(ch==="'"||ch==='"'||ch.charCodeAt(0)===96){quote=ch;continue}
  if(ch==="{")depth++;
  if(ch==="}"&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error("Unclosed function: "+name);
}
class Vec3{
 constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z)}
}
let now=100000;
class FakeDate extends Date{static now(){return now}}
const context=vm.createContext({
 Date:FakeDate,Math,Number,String,Object,Array,Set,Map,
 world:{home:0,planets:[
  {id:0,name:"Origin",orbit:20,pos:new Vec3(0,0,0)},
  {id:1,name:"Destination",orbit:40,pos:new Vec3(30,0,40)},
  {id:2,name:"Third World",orbit:60,pos:new Vec3(0,0,80)}
 ]},
 S:{ship:{name:"Pioneer",location:0,fuel:100,maxFuel:100,cargo:{},capacity:100},routes:[],routeId:1,activeColony:0,done:{}},
 say(){},save(){context.saved=(context.saved||0)+1},hud(){context.hudCalls=(context.hudCalls||0)+1},
 techLevel(){return 0},view:"sys",trans:false,menuOpen:false,SC:{follow:-1},pan:{style:{display:"none"}},
 selectPlanet(id){context.selected=id},shipPanel(){},enterCalls:0,enterPlanet(){context.enterCalls++;},
 T:{},FP:{},fpControls:{style:{}},fpMapWrap:{style:{}},fpGrp:{visible:false},plGrp:{visible:false},atmGrp:{visible:false},
 labels:{style:{}},bgroups:[],SOUND:{}
});
const names=["normalizePlayerShipTransit","ensureStage3","shipTravel","stage7Tick","travel","enterPlanet"];
vm.runInContext(names.map(extractFunction).join("\n"),context);
const started=context.shipTravel(1);
assert.equal(started,true,"valid destination starts travel");
assert.equal(context.S.ship.location,0,"ship remains at its origin until actual arrival");
assert.equal(context.S.ship.transit.to,1,"transit records the selected destination");
assert.equal(context.S.ship.transit.distance,50,"route uses current 3D orbital separation");
assert.equal(context.S.ship.fuel,95,"fuel is deducted exactly once using actual route distance");
assert.equal(context.S.ship.transit.duration,11,"travel duration is derived from route distance");
assert.equal(context.enterCalls,0,"departure does not enter the destination planet");
assert.equal(context.shipTravel(2),false,"a second trip cannot start while the Pioneer is in transit");
assert.equal(context.S.ship.transit.to,1,"a blocked second trip cannot replace the active destination");
context.enterPlanet(1);
assert.equal(context.enterCalls,0,"direct planet entry is rejected before the ship docks");
assert.equal(context.travel(2),undefined,"travel UI cannot bypass an active transit");
assert.equal(context.enterCalls,0,"selecting another destination during transit cannot land the player");
now+=12000;
context.stage7Tick(0);
assert.equal(context.S.ship.location,1,"arrival updates the docked location to the actual destination");
assert.equal(context.S.ship.transit,null,"arrival clears the active transit");
assert.equal(context.enterCalls,0,"arrival alone does not force the player onto the surface");
assert.equal(context.selected,1,"arrival focuses the destination in solar-system view");
assert.ok(context.saved>=2,"departure and arrival are saved");

context.S.ship={name:"Pioneer",location:0,fuel:50,maxFuel:100,cargo:{},capacity:100,transit:{from:0,to:1,duration:10,startedAt:now-3000}};
context.ensureStage3();
assert.equal(context.S.ship.transit.elapsed,3,"legacy saves without elapsed time derive progress from startedAt");
assert.equal(context.S.ship.location,0,"loading a saved in-flight trip preserves the origin until arrival");

context.S.ship={name:"Pioneer",location:0,fuel:80,maxFuel:100,cargo:{},capacity:100,transit:{from:0,to:99,elapsed:1,duration:10,fuel:5}};
context.ensureStage3();
assert.equal(context.S.ship.transit,null,"invalid saved destination is safely cancelled");
assert.equal(context.S.ship.fuel,85,"cancelled malformed transit refunds its recorded fuel once");
assert.equal(context.S.ship.travelRepairPending,true,"save repair is marked for persistence");

context.S.ship={name:"Pioneer",location:0,fuel:1,maxFuel:100,cargo:{},capacity:100};
assert.equal(context.shipTravel(1),false,"insufficient fuel prevents departure");
assert.equal(context.S.ship.transit,undefined,"failed fuel check creates no transit");
context.S.ship={name:"Pioneer",location:0,fuel:100,maxFuel:100,cargo:{},capacity:100};
assert.equal(context.shipTravel(0),true,"already docked destination is a no-op");
assert.equal(context.S.ship.transit,undefined,"same-planet selection does not create a fake trip");
for(const token of ["function normalizePlayerShipTransit(sh)","The Pioneer has not arrived at this planet yet.","Cannot land until the Pioneer has arrived and docked","routeDistance=a.pos.distanceTo(b.pos)","if(sh.location!==pid)return say"])assert.ok(html.includes(token),"missing Stage 49 integration: "+token);
assert.ok(html.includes("selectPlanet(dest,false);SC.follow=dest"),"arrival focuses the docked destination without auto-deploying");
assert.ok(html.includes("sh.transit={from,to:pid,elapsed:0,duration,fuel,distance,startedAt:Date.now()}"),"travel persists origin, destination, elapsed time, duration, fuel and distance");
console.log("Stage 49 solar-system and travel tests passed: 3D route distance, fuel and duration, no teleport on selection/departure, active-trip lock, arrival-only docking, direct landing guard, legacy in-flight migration, malformed-save recovery/refund, insufficient fuel, and same-planet no-op.");
