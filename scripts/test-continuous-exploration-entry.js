'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const scripts=html.split('<script').slice(1).map(part=>part.slice(part.indexOf('>')+1).split('</script>')[0]).filter(code=>code.trim());
for(const script of scripts)new vm.Script(script);
function extractFunction(name){
 const start=html.indexOf('function '+name+'(');assert.notEqual(start,-1,'function exists: '+name);
 const open=html.indexOf('{',start);let depth=0,quote=null,escaped=false,lineComment=false,blockComment=false;
 for(let i=open;i<html.length;i++){
  const ch=html[i],next=html[i+1];
  if(lineComment){if(ch==='\n')lineComment=false;continue}
  if(blockComment){if(ch==='*'&&next==='/'){blockComment=false;i++}continue}
  if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){lineComment=true;i++;continue}
  if(ch==='/'&&next==='*'){blockComment=true;i++;continue}
  if(ch==="'"||ch==='"'||ch===String.fromCharCode(96)){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('Unclosed function: '+name);
}
const context=vm.createContext({PT:{rocky:{gas:false},grass:{gas:false},gas:{gas:true}}});
vm.runInContext([extractFunction('fpCanEnterExploration'),extractFunction('fpPreferredExplorationLocation')].join('\n'),context);
const can=context.fpCanEnterExploration;
assert.equal(can({id:3,type:'grass'},{location:3,transit:null}),true,'arrived Pioneer allows entry');
assert.equal(can({id:3,type:'grass'},{location:2,transit:null}),false,'Pioneer at another planet blocks entry');
assert.equal(can({id:3,type:'grass'},{location:3,transit:{to:3}}),false,'in-transit Pioneer blocks entry');
assert.equal(can({id:3,type:'gas'},{location:3}),false,'gas giants cannot be entered');
assert.equal(can({id:3,type:'grass'},null),false,'missing Pioneer blocks entry');
const locations=[{id:'waystone-1',type:'waystone',spawnX:12,spawnZ:14},{id:'cache-1',type:'poi',spawnX:4,spawnZ:4}];
const preferred=context.fpPreferredExplorationLocation({preferredStartLocationId:'waystone-1',discoveredWaystones:['waystone-1']},locations);
assert.equal(preferred.spawnX,12,'a discovered waystone can be selected');
assert.equal(context.fpPreferredExplorationLocation({preferredStartLocationId:'waystone-1',discoveredWaystones:[]},locations),null,'undiscovered waystones cannot be selected');
assert.equal(context.fpPreferredExplorationLocation({preferredStartLocationId:'waystone-1',discoveredWaystones:['waystone-1'],x:5,z:6},locations).spawnX,12,'an explicitly selected discovered waystone overrides the saved last position');
assert.equal(context.fpPreferredExplorationLocation({preferredStartLocationId:'city-center',discoveredWaystones:['waystone-1'],x:5,z:6},locations).spawnX,0,'an explicitly selected City Center overrides the saved last position');
assert.equal(context.fpPreferredExplorationLocation({discoveredWaystones:['waystone-1'],x:5,z:6},locations),null,'without an explicit preference, the saved last position remains the default');
assert.equal(context.fpPreferredExplorationLocation({discoveredWaystones:[]},locations),null,'City Center remains the default');
const plUpdate=extractFunction('plUpdate');
assert.ok(plUpdate.includes('fpCanEnterExploration(curP,S?.ship)'),'zoom entry rechecks Pioneer docking');
assert.ok(plUpdate.includes('enterFirstPerson()'),'close zoom flows directly into first person');
assert.ok(!plUpdate.includes('openExplorationLoadout()'),'zoom no longer stops at a separate Deploy/Explore panel');
const loadout=extractFunction('renderExplorationLoadout');
assert.ok(!loadout.includes('onclick="deployExplorationFromLoadout()'),'loadout no longer requires a separate Deploy button');
assert.ok(html.includes('CLOSE LOADOUT'),'preparation loadout remains available without being a separate exploration gate');
assert.ok(html.includes('OPTIONAL STARTING WAYSTONE'),'loadout exposes the optional discovered-waystone start choice');
assert.ok(html.includes('Your last saved position is the default on return visits.'),'saved position remains the default without an explicit selection');
assert.ok(html.includes('city.value="city-center"'),'City Center can be deliberately selected on a later visit');
assert.ok(html.includes('last.value=""'),'last saved position remains an explicit default option');
assert.ok(html.includes('This explicit choice overrides your last saved position on the next visit.'),'explicit starting choices override saved coordinates');
assert.ok(html.includes('Exploration Loadout<small>Weapons / vehicles / upgrades</small>'),'planetary management has a manual loadout entry point');
console.log('Stage 54 continuous exploration-entry tests passed: direct zoom transition, Pioneer arrival gate, solid-planet gate, manual equipment access, no separate Deploy button, and discovered-waystone and City Center preferences overriding saved position only when explicitly selected.');
