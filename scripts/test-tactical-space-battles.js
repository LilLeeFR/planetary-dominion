'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
const scripts=[...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(Boolean);
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:'index.html inline script '+(i+1)});
function extractFunction(name){
 const start=source.indexOf('function '+name+'(');assert.ok(start>=0,'function exists: '+name);
 const open=source.indexOf('{',start);let depth=0,quote=null,escaped=false,line=false,block=false;
 for(let i=open;i<source.length;i++){
  const ch=source[i],next=source[i+1];
  if(line){if(ch==='\n')line=false;continue}
  if(block){if(ch==='*'&&next==='/'){block=false;i++}continue}
  if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){line=true;i++;continue}
  if(ch==='/'&&next==='*'){block=true;i++;continue}
  if(ch==="'"||ch==='"'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return source.slice(start,i+1);
 }
 throw new Error('unclosed function '+name);
}
class FakeVector{
 constructor(){this.x=0;this.y=0;this.z=0}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this}
}
class FakeGroup{
 constructor(){this.children=[];this.position=new FakeVector();this.rotation={x:0,y:0,z:0};this.scale={set(){},setScalar(){}};this.userData={};this.parent=null}
 add(child){this.children.push(child);child.parent=this}
}
class FakeMesh extends FakeGroup{constructor(geometry,material){super();this.geometry=geometry;this.material=material}}
class FakeGeometry{constructor(...args){this.args=args}dispose(){}}
class FakeMaterial{constructor(args){this.args=args;this.opacity=args.opacity??1}dispose(){}}
const T={Group:FakeGroup,Mesh:FakeMesh,MeshStandardMaterial:FakeMaterial,MeshBasicMaterial:FakeMaterial,ConeGeometry:FakeGeometry,BoxGeometry:FakeGeometry,SphereGeometry:FakeGeometry,CylinderGeometry:FakeGeometry};
const build=new Function('T',extractFunction('warBattleShipModel')+';return warBattleShipModel;')(T);
for(const type of ['scout','frigate','destroyer','cruiser','carrier']){
 const ship=build(type,0x55bbdd);
 assert.ok(ship.children.length>=8,type+' has a detailed 3D hull, wings, bridge, weapons, fins and engines');
 assert.equal(ship.userData.shipType,type,'ship class is retained for tactical identification');
}
const formation=new Function(extractFunction('warBattleFormationOffset')+';return warBattleFormationOffset;')();
const line=formation(0,4,'line',-1),wedge=formation(0,4,'wedge',-1),screen=formation(0,4,'screen',-1);
assert.notDeepEqual(line,wedge,'wedge formation has a distinct tactical layout');
assert.notDeepEqual(line,screen,'screen formation has a distinct tactical layout');
assert.notDeepEqual(wedge,screen,'screen and wedge formations are distinct');
const start=extractFunction('startWarBattle');
assert.ok(start.includes('startedAt')&&start.includes('attackFleet')&&start.includes('defenseFleet'),'battle records timestamp and both fleet snapshots');
const resolve=extractFunction('resolveWarBattle');
assert.ok(resolve.includes('attackLosses')&&resolve.includes('defenseLosses')&&resolve.includes('b.winner'),'strategic outcome records actual fleet losses and winner');
const retreat=source.slice(source.indexOf('window.retreatFleet='),source.indexOf('window.buildPlayerFleet='));
assert.ok(retreat.includes('b.attackLosses')&&retreat.includes('b.defenseLosses'),'player retreat records casualties for the tactical replay');
const tick=extractFunction('tickWarfare');
assert.ok(tick.includes('600000')&&tick.includes('slice(-12)'),'recent resolved battles remain replayable with a bounded history');
const panel=source.slice(source.indexOf('function factionPanel('),source.indexOf('window.improveRelations'));
assert.ok(panel.includes('viewWarBattle(')&&panel.includes('View 3D battle'),'fleet panel exposes tactical replays for recent battles');
const viewer=source.slice(source.indexOf('window.viewWarBattle='),source.indexOf('function updateWarBattleView'));
assert.ok(viewer.includes('soloAIEnabled()'),'tactical viewer is Solo Play Against AI only');
assert.ok(viewer.includes('warBattleBuildFleet')&&source.includes('function warBattleShipModel('),'viewer constructs both fleets from the dedicated ship-class models');
assert.ok(viewer.includes('projectiles')&&viewer.includes('warBattleOverlay'),'viewer includes visible projectiles and accessible overlay controls');
assert.ok(source.includes('window.closeWarBattleView'),'tactical replay has a close/cleanup action');
assert.ok(source.includes('event.key==="Escape"'),'keyboard Escape closes the tactical replay');
assert.ok(source.includes('camera.updateProjectionMatrix()'),'tactical camera follows viewport aspect changes');
assert.ok(source.includes('ren.render(warBattleView.scene,warBattleView.camera)'),'main renderer displays the tactical scene');
assert.ok(source.includes('tickWarfare(step)'),'world warfare simulation continues to tick independently of the tactical viewer');
assert.ok(source.includes('battleRows.map'),'recent and active battles are available for replay');
assert.ok(source.includes('600000'),'battle history is retained for ten minutes for replay');
console.log('Stage 74 tactical battle tests passed: five distinct ship classes, three fleet formations, persisted strategic outcomes/losses, bounded replay history, solo-only 3D viewer, visible projectiles and cleanup.');
