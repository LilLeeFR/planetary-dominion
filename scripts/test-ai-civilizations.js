const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const html=fs.readFileSync("index.html","utf8");
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1].trim()).filter(Boolean);
assert.ok(scripts.length,"game inline script exists");
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:"index.html inline script "+(i+1)});
function extractFunction(name){
 const start=html.indexOf("function "+name+"(");assert.notEqual(start,-1,"function exists: "+name);
 const open=html.indexOf("{",start);let depth=0,quote=null,escaped=false,line=false,block=false;
 for(let i=open;i<html.length;i++){
  const ch=html[i],next=html[i+1];
  if(line){if(ch==="\n")line=false;continue}
  if(block){if(ch==="*"&&next==="/"){block=false;i++}continue}
  if(quote){if(escaped)escaped=false;else if(ch.charCodeAt(0)===92)escaped=true;else if(ch===quote)quote=null;continue}
  if(ch==="/"&&next==="/"){line=true;i++;continue}
  if(ch==="/"&&next==="*"){block=true;i++;continue}
  if(ch==="'"||ch==='"'||ch.charCodeAt(0)===96){quote=ch;continue}
  if(ch==="{")depth++;
  if(ch==="}"&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error("Unclosed function: "+name);
}
function extractConst(name){
 const m=html.match(new RegExp("const "+name+"\\s*=\\s*([\\[{][\\s\\S]*?[\\]}]);"));
 assert.ok(m,"constant exists: "+name);return "const "+name+"="+m[1]+";";
}
const names=["factionId","factionById","factionName","makeAIColony","normalizeAIColony","soloAIEnabled","deactivateAIForNonSolo","factionScore","initializeFactions","ensureWarfare","fleetPower","fleetSummary","warRecord","aiCreateColony","aiTravel","tickFactionEconomy","aiBuildDecision","aiCommissionFleet","tickFactions","startWarBattle","removeFleetShips","resolveWarBattle","tickWarfare"];
const source=[extractConst("FACTION_NAMES"),extractConst("FACTION_LEADERS"),extractConst("FACTION_COLORS"),extractConst("AI_RESOURCE_DEFAULTS"),extractConst("WAR_SHIPS"),...names.map(extractFunction)].join("\n");
let clock=100000;
class FakeDate extends Date{static now(){return clock}}
let seed=17;
function hashStr(v){let h=2166136261;for(const c of String(v)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(n){let x=(Number(n)||seed)>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
const world={seed:12345,home:0,planets:Array.from({length:12},(_,id)=>({id,name:"World "+id,type:id===11?"gas":"rocky",orbit:10+id*15,owner:id===0?"player":null}))};
const PT={rocky:{gas:false},gas:{gas:true}};
const TECH={wind:{ok:true,tree:"shared",cost:100,req:null},bioinformatics:{ok:true,tree:"science",cost:20,req:null},militaryDoctrine:{ok:true,tree:"military",cost:100,req:null}};
const MP={role:null};
const context=vm.createContext({
 Date:FakeDate,Math,Number,String,Object,Array,Set,Map,JSON,Infinity,NaN,
 world,PT,TECH,MP,rng,hashStr,
 S:{gameMode:"solo",factions:[],inv:{brick:0,alloy:0},mil:0,done:{},activeColony:0,colonies:{},blds:[],warfare:null},
 window:{},say(){},save(){context.saves=(context.saves||0)+1},confirm(){return true},
 ensureColony(pid){context.S.colonies[pid]=context.S.colonies[pid]||{inv:{brick:20,veg:5},blds:[]};return context.S.colonies[pid]},
 colonyData(pid){return {inv:context.S.inv,blds:context.S.blds}},
 playerColonies(){return world.planets.filter(p=>p.owner==="player")},
 playerPopulation(){return 0},playerResearchCount(){return 0},world
});
vm.runInContext(source,context);
const S=context.S;
context.initializeFactions(true);
assert.equal(S.factions.length,3,"a solo world generates three independent AI civilizations");
assert.equal(S.factions.filter(f=>world.planets[f.home].owner==="ai:"+f.id).length,3,"each faction owns its own homeworld");
for(const f of S.factions){
 assert.ok(f.colonyData[f.home].buildings.some(b=>b.t==="copper"),"AI homeworld has copper extraction");
 assert.ok(f.colonyData[f.home].buildings.some(b=>b.t==="iron"),"AI homeworld has iron extraction");
 assert.ok(f.fleet.scout>=1&&f.fleet.frigate>=1,"AI faction receives a saved starter fleet");
}
const preserved=S.factions[0],oldPopulation=preserved.colonyData[preserved.home].population;
preserved.colonyData[preserved.home].inv.brick=-30;
preserved.colonyData[preserved.home].buildings=null;
preserved.relations.player=500;
preserved.fleet.destroyer=-4;
preserved.warWith=[preserved.id,"missing","faction-2"];
context.initializeFactions(false);
assert.equal(S.factions[0].colonyData[preserved.home].inv.brick,0,"negative legacy resource stock is safely clamped without resetting the faction");
assert.ok(Array.isArray(S.factions[0].colonyData[preserved.home].buildings),"legacy missing building lists migrate safely");
assert.equal(S.factions[0].colonyData[preserved.home].population,oldPopulation,"saved population is preserved");
assert.equal(S.factions[0].relations.player,100,"diplomacy is bounded");
assert.equal(S.factions[0].fleet.destroyer,0,"negative saved fleet counts are repaired");
assert.ok(!S.factions[0].warWith.includes(S.factions[0].id)&&!S.factions[0].warWith.includes("missing"),"invalid/self war references are removed");
assert.ok(S.factions[0].warWith.includes("faction-2"),"valid AI rivalry is preserved");
assert.ok(S.factions[1].warWith.includes("faction-1"),"saved AI rivalries are made symmetric");
const first=S.factions[0],ship=first.ships[0],origin=ship.location;
assert.equal(context.aiTravel(first,ship,world.planets.find(p=>!p.owner&&p.type!=="gas").id,1),true,"AI Pioneer can begin a valid physical trip");
assert.equal(ship.location,origin,"AI ship remains at origin until travel completes");
assert.ok(ship.transit&&ship.fuel<90,"AI travel records transit and consumes finite fuel");
assert.equal(context.aiTravel(first,ship,world.home,1),false,"an AI ship cannot replace an active trip");
ship.transit=null;ship.location=origin;ship.fuel=0;
assert.equal(context.aiTravel(first,ship,world.home===origin?1:world.home,1),false,"insufficient AI fuel prevents travel");
const econ=first.colonyData[first.home],beforeCopper=econ.inv.copper,beforeIron=econ.inv.iron;
context.tickFactionEconomy(first,30);
assert.ok(econ.inv.copper>beforeCopper&&econ.inv.iron>beforeIron,"AI mines produce finite copper and iron");
assert.ok(econ.inv.alloy>=0,"AI alloy processing never produces negative stock");
const fleet=first.fleet.frigate||0;econ.inv.brick=100;econ.inv.alloy=10;first.research.military=100;
assert.equal(context.aiCommissionFleet(first),true,"AI can commission a fleet ship when it can afford it");
assert.equal(first.fleet.frigate,fleet+1,"AI fleet grows only after a valid commission");
assert.equal(econ.inv.brick,82,"AI ship commissioning deducts its brick cost");
assert.equal(econ.inv.alloy,8,"AI ship commissioning deducts its alloy cost");
assert.equal(first.research.military,73,"AI ship commissioning deducts military research");
econ.inv.brick=0;econ.inv.alloy=0;first.research.military=0;
const noFundsFleet=first.fleet.frigate;
assert.equal(context.aiCommissionFleet(first),false,"AI cannot commission an unaffordable ship");
assert.equal(first.fleet.frigate,noFundsFleet,"failed commissioning does not create free fleet ships");
const freeFleet=first.fleet.frigate;first.militaryStock=9999;first.lastDecision=0;
context.tickFactions(12);
assert.equal(first.fleet.frigate,freeFleet,"legacy militaryStock cannot generate free AI ships");
const freePlanet=world.planets.find(p=>!p.owner&&p.type!=="gas");
assert.equal(context.aiCreateColony(first,freePlanet.id),true,"AI can establish an available solid-world colony");
assert.equal(context.aiCreateColony(first,freePlanet.id),false,"AI cannot create duplicate colonies");
assert.equal(context.aiCreateColony(first,11),false,"AI cannot colonize gas giants");
const rival=S.factions[1],target=rival.home;
S.playerFleet={scout:0,frigate:0,destroyer:100,cruiser:0,carrier:0};
const attacker={id:"player",name:"Player",fleet:S.playerFleet};
const battle=context.startWarBattle(attacker,rival,target,"invasion");
assert.ok(battle&&battle.status==="engaged","player invasion starts a real pending battle");
assert.equal(context.startWarBattle(attacker,rival,target,"invasion"),null,"duplicate active battles are rejected");
assert.equal(context.startWarBattle(attacker,attacker,target,"space"),null,"self-battles are rejected");
clock+=8000;
assert.equal(context.resolveWarBattle(battle),true,"pending battle resolves");
assert.equal(context.resolveWarBattle(battle),false,"a completed battle cannot be resolved or award a second outcome");
assert.equal(world.planets[target].owner,"player","winning invasion transfers planetary ownership");
assert.ok(!rival.colonies.includes(target),"captured planet is removed from defeated faction colonies");
assert.ok(S.colonies[target],"captured planet receives a persistent player colony record");
const a=S.factions[0],d=S.factions[2],aiTarget=d.home;
a.fleet={scout:0,frigate:0,destroyer:1000,cruiser:0,carrier:0,formation:"wedge",strategy:"aggressive"};
d.fleet={scout:1,frigate:0,destroyer:0,cruiser:0,carrier:0,formation:"line",strategy:"balanced"};
const aiBattle=context.startWarBattle(a,d,aiTarget,"invasion");
S.warfare.blockades.push(aiTarget);
assert.ok(aiBattle,"AI-versus-AI invasion can be scheduled");
clock+=8000;assert.equal(context.resolveWarBattle(aiBattle),true,"AI-versus-AI battle resolves");
assert.equal(world.planets[aiTarget].owner,"ai:"+a.id,"winning AI captures a rival world");
assert.ok(a.colonies.includes(aiTarget)&&!d.colonies.includes(aiTarget),"AI conquest updates both faction colony rosters");
assert.ok(!S.warfare.blockades.includes(aiTarget),"successful conquest lifts the defeated colony blockade");
S.warfare.blockades=[a.home];
context.tickFactionEconomy(a,10);
assert.ok(a.colonyData[a.home].production.copper<0.05,"an orbital blockade cuts AI colony extraction output in half");
S.warfare.blockades=[];
S.playerFleet={scout:1,frigate:0,destroyer:0,cruiser:0,carrier:0};
const blockadeBattle=context.startWarBattle(a,{id:"player",name:"Player",fleet:S.playerFleet},world.home,"space");
assert.ok(blockadeBattle,"enemy fleet can engage the player homeworld");
clock+=8000;assert.equal(context.resolveWarBattle(blockadeBattle),true,"enemy orbital engagement resolves");
assert.ok(S.warfare.blockades.includes(world.home),"a victorious enemy orbital attack establishes a persistent blockade");
assert.ok(html.includes("eff*=.5"),"blockaded active colonies suffer the implemented production penalty");
const corruptBattle={id:999,attacker:a.id,defender:d.id,target:999,kind:"invasion",status:"engaged",resolveAt:0};
S.warfare.battles.push(corruptBattle);context.ensureWarfare();
assert.ok(!S.warfare.battles.includes(corruptBattle),"invalid saved battle targets are discarded");
S.gameMode="standard";const savedFactions=S.factions.length;
context.tickFactions(30);context.tickWarfare(30);
assert.equal(S.factions.length,savedFactions,"non-solo simulation cannot advance AI factions");
context.initializeFactions(false);
assert.equal(S.factions.length,0,"standard mode removes AI civilizations");
assert.ok(world.planets.every(p=>!String(p.owner||"").startsWith("ai:")),"standard mode cannot retain AI-owned planets");
S.gameMode="solo";MP.role="host";context.initializeFactions(false);
assert.equal(context.soloAIEnabled(),false,"multiplayer host is not treated as solo AI");
assert.equal(S.factions.length,0,"multiplayer initialization removes AI factions");
for(const token of ["function aiCommissionFleet(f)","c.production.copper=count(\"copper\")","c.production.iron=count(\"iron\")","const alloyMake=","aiCommissionFleet(f)","function normalizeAIColony","if(!soloAIEnabled()||!attacker||!defender","![\"nonAggression\",\"trade\",\"alliance\"].includes(type)","tickFactions(step);tickWarfare(step)"])assert.ok(html.includes(token),"missing Stage 50 integration: "+token);
console.log("Stage 50 AI civilization and warfare tests passed: solo-only faction generation, safe save migration, resource extraction and alloy processing, paid fleet commissioning, AI colony/travel logic, duplicate battle prevention, player and AI invasions, battle save repair, and multiplayer isolation.");
