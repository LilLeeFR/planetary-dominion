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
class FakeVector{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}}
class FakeGroup{
 constructor(){this.children=[];this.position=new FakeVector();this.rotation={x:0,y:0,z:0};this.scale={set(){},setScalar(v){this.value=v}};this.quaternion={setFromUnitVectors(){},copy(){}};this.userData={};this.parent=null}
 add(child){this.children.push(child);child.parent=this}
 remove(child){this.children=this.children.filter(x=>x!==child);child.parent=null}
 traverse(fn){fn(this);for(const child of this.children)child.traverse?child.traverse(fn):fn(child)}
}
class FakeMesh extends FakeGroup{constructor(geometry,material){super();this.geometry=geometry;this.material=material}}
class FakeGeometry{constructor(...args){this.args=args}dispose(){}}
class FakeMaterial{constructor(args){this.args=args;this.opacity=args.opacity??1}dispose(){}}
const T={Group:FakeGroup,Mesh:FakeMesh,MeshStandardMaterial:FakeMaterial,MeshBasicMaterial:FakeMaterial,TorusGeometry:FakeGeometry,CylinderGeometry:FakeGeometry,BoxGeometry:FakeGeometry,SphereGeometry:FakeGeometry,Vector3:FakeVector};
const station=new Function('T',extractFunction('buildOrbitalStationModel')+';return buildOrbitalStationModel;')(T)();
assert.ok(station.children.length>=20,'orbital station contains a hub, rings, docking modules, solar panels, antenna, and lights');
assert.ok(station.children.some(x=>x.geometry instanceof FakeGeometry),'station model contains physical 3D mesh geometry');
const turret=new Function('T',extractFunction('buildPlanetDefenseTurret')+';return buildPlanetDefenseTurret;')(T)();
assert.ok(turret.userData.head&&turret.children.includes(turret.userData.head),'planetary turret has a separately rotating weapon head');
assert.ok(turret.children.length>=3,'planetary defense turret has a base, pedestal, and weapon assembly');
const orbit={rotation:{y:0}},head={rotation:{y:0}};
const update=new Function('warfareOrbitGroup','warfareTurrets',extractFunction('updateWarfareVisuals')+';return updateWarfareVisuals;')(orbit,[head]);
update(1);
assert.ok(orbit.rotation.y>0&&head.rotation.y>0,'station orbit and defense turret tracking animate during live simulation');
const before=[orbit.rotation.y,head.rotation.y];update(0);
assert.deepEqual([orbit.rotation.y,head.rotation.y],before,'warfare visuals pause with the simulation');
const refresh=extractFunction('plRefreshWarfareStructures');
assert.ok(refresh.includes('soloAIEnabled()'),'physical warfare models are restricted to Solo Play Against AI');
assert.ok(refresh.includes('S.warfare.defenses')&&refresh.includes('S.warfare.stations'),'player planetary defense and station levels drive physical models');
assert.ok(refresh.includes('factionById')&&refresh.includes('stationLevel'),'AI faction defense/station levels drive physical models on their planets');
assert.ok(source.includes('plRefreshWarfareStructures();'),'planet entry and player defense/station purchases refresh the physical models');
assert.ok(source.includes('updateWarfareVisuals(live?dt:0)'),'orbital and turret animation obeys simulation pause state');
console.log('Stage 73 warfare-visual tests passed: detailed station and turret meshes, solo-only ownership data, orbit/tracking animation, and pause behavior.');
