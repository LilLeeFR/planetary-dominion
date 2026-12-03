
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
for(const script of [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)].map(m=>m[1]).filter(Boolean))new vm.Script(script);
function extractFunction(name){
 const start=html.indexOf('function '+name+'(');assert.notEqual(start,-1,'function exists: '+name);
 const open=html.indexOf('{',start);let depth=0,quote=null,escape=false,line=false,block=false;
 for(let i=open;i<html.length;i++){
  const ch=html[i],next=html[i+1];
  if(line){if(ch==='\\n')line=false;continue}
  if(block){if(ch==='*'&&next==='/'){block=false;i++}continue}
  if(quote){if(escape)escape=false;else if(ch==='\\\\')escape=true;else if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){line=true;i++;continue}
  if(ch==='/'&&next==='*'){block=true;i++;continue}
  if(ch==="'"||ch=='"'||ch==='\\`'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('Unclosed function: '+name);
}
const context=vm.createContext({PT:{rocky:{gas:false},grass:{gas:false},gas:{gas:true}}});
vm.runInContext([extractFunction('fpCanEnterExploration'),extractFunction('fpPreferredWaystoneLocation')].join('\\n'),context);
const can=context.fpCanEnterExploration;
assert.equal(can({id:3,type:'grass'},{location:3,transit:null}),true,'arrived Pioneer allows entry');
assert.equal(can({id:3,type:'grass'},{location:2,transit:null}),false,'Pioneer at another planet blocks entry');
assert.equal(can({id:3,type:'grass'},{location:3,transit:{to:3}}),false,'in-transit Pioneer blocks entry');
assert.equal(can({id:3,type:'gas'},{location:3}),false,'gas giants cannot be entered');
assert.equal(can({id:3,type:'grass'},null),false,'missing Pioneer blocks entry');
const locations=[{id:'waystone-1',type:'waystone',spawnX:12,spawnZ:14},{id:'cache-1',type:'poi',spawnX:4,spawnZ:4}];
const preferred=context.fpPreferredWaystoneLocation({preferredStartLocationId:'waystone-1',discoveredWaystones:['waystone-1']},locations);
assert.equal(preferred.spawnX,12,'a discovered waystone can be selected');
assert.equal(context.fpPreferredWaystoneLocation({preferredStartLocationId:'waystone-1',discoveredWaystones:[]},locations),null,'undiscovered waystones cannot be selected');
assert.equal(context.fpPreferredWaystoneLocation({preferredStartLocationId:'waystone-1',discoveredWaystones:['waystone-1'],x:5,z:6},locations),null,'saved last position overrides preferred waystone');
assert.equal(context.fpPreferredWaystoneLocation({discoveredWaystones:[]},locations),null,'City Center remains the default');
const plUpdate=extractFunction('plUpdate');
assert.ok(plUpdate.includes('fpCanEnterExploration(curP,S?.ship)'),'zoom entry rechecks Pioneer docking');
assert.ok(plUpdate.includes('enterFirstPerson()'),'close zoom flows directly into first person');
assert.ok(!plUpdate.includes('openExplorationLoadout()'),'zoom no longer stops at a separate Deploy/Explore panel');
const loadout=extractFunction('renderExplorationLoadout');
assert.ok(!loadout.includes('onclick="deployExplorationFromLoadout()'),'loadout no longer requires a separate Deploy button');
assert.ok(html.includes('CLOSE LOADOUT'),'preparation loadout remains available without being a separate exploration gate');
assert.ok(html.includes('OPTIONAL STARTING WAYSTONE'),'loadout exposes the optional discovered-waystone start choice');
assert.ok(html.includes('Your saved last position always takes priority'),'waystone choice preserves return position');
assert.ok(html.includes('Exploration Loadout<small>Weapons / vehicles / upgrades</small>'),'planetary management has a manual loadout entry point');
console.log('Stage 54 continuous exploration-entry tests passed: direct zoom transition, Pioneer arrival gate, solid-planet gate, manual equipment access, no separate Deploy button, and discovered-waystone preference with saved-position priority.');
