'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const inline=html.split('<script').slice(1).map(part=>part.slice(part.indexOf('>')+1).split('</script>')[0]).filter(code=>code.trim());
for(let i=0;i<inline.length;i++)new (require('node:vm').Script)(inline[i],{filename:'index.html inline script '+(i+1)});

const helperMatch=html.match(/function fpInsideArrivalCityCenter\(x,z\)\{[^}]*\}/);
assert.ok(helperMatch,'arrival plaza exclusion helper exists');
const inside=new Function(helperMatch[0]+';return fpInsideArrivalCityCenter;')();
assert.equal(inside(0,0),true,'the plaza center is protected from random clutter');
assert.equal(inside(17,0),true,'the plaza exclusion includes its outer service ring');
assert.equal(inside(18,0),false,'terrain and discoveries resume outside the plaza exclusion');

class Vec3{constructor(){this.x=0;this.y=0;this.z=0}set(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;return this}}
class Group{constructor(){this.children=[];this.position=new Vec3();this.rotation=new Vec3();this.scale=new Vec3();this.userData={}}add(child){this.children.push(child);child.parent=this;return this}traverse(fn){fn(this);for(const child of this.children)child.traverse?child.traverse(fn):fn(child)}}
class Geometry{constructor(...args){this.args=args}}
class Material{constructor(options){this.options=options}}
class Mesh extends Group{constructor(geometry,material){super();this.geometry=geometry;this.material=material;this.castShadow=false;this.receiveShadow=false}}
const T={Group,Mesh,CylinderGeometry:Geometry,TorusGeometry:Geometry,SphereGeometry:Geometry,BoxGeometry:Geometry,ConeGeometry:Geometry,MeshStandardMaterial:Material};
const FP={objects:[]},fpGrp=new Group(),fpHeight=(x,z)=>2+x*.01+z*.02;
const start=html.indexOf('function fpBuildArrivalCityCenter(p){');
const end=html.indexOf('\n// STAGE 70',start);
assert.ok(start>=0&&end>start,'arrival plaza constructor is present before the avatar stage');
const constructor=html.slice(start,end).trim();
const build=new Function('T','FP','fpGrp','fpHeight',constructor+';return fpBuildArrivalCityCenter;')(T,FP,fpGrp,fpHeight);
const ref=build({id:42,type:'forest'});
assert.ok(ref&&ref.mesh,'arrival plaza returns a physical scene object');
assert.equal(ref.id,'arrival-hub-42','arrival plaza has a stable planet-specific identity');
assert.equal(ref.type,'building','arrival plaza is represented as a discoverable building');
assert.equal(ref.returnPoint,true,'arrival plaza is an approved physical return point');
assert.equal(ref.data.name,'Planetary City Center','arrival plaza has a clear map/interact label');
assert.ok(ref.mesh.children.length>=35,'arrival plaza includes a central beacon, service structures, lighting, walkways and a Pioneer pad');
assert.equal(FP.objects.length,1,'arrival plaza is registered exactly once in the physical interaction world');
assert.ok(fpGrp.children.includes(ref.mesh),'arrival plaza is attached to the planetary scene');

const surfaceStart=html.indexOf('function fpSurfaceBuild(p){');
const surfaceEnd=html.indexOf('\nfunction fpBuildArrivalCityCenter',surfaceStart);
const surface=html.slice(surfaceStart,surfaceEnd);
assert.ok(surface.includes('fpBuildArrivalCityCenter(p);'),'every planetary surface build includes the deterministic arrival city center');
assert.ok(surface.includes("fpHeight(0,26,p),26"),'the landed Pioneer is parked beyond the city plaza');
assert.ok(surface.includes("x:0,z:26,r:3.4,type:'ship'"),'the physical Pioneer return point matches its rendered position');
assert.ok(html.includes('FP.x=0;FP.z=5;'),'a first-time expedition starts inside the city-center plaza');
assert.ok(html.includes('if(Number.isFinite(FP.explore.x)){FP.x=FP.explore.x;FP.z=FP.explore.z;'),'returning expeditions restore their saved last position');
assert.ok(html.includes('fpPreferredExplorationLocation(saved,deploymentLocationCatalog())'),'a deliberately selected discovered waystone remains available on later visits');

const chunkStart=html.indexOf('function fpBuildTerrainChunk(p,cx,cz){');
const chunkEnd=html.indexOf('\nfunction fpEnsureChunks',chunkStart);
const chunk=html.slice(chunkStart,chunkEnd);
assert.ok(chunk.includes('fpInsideArrivalCityCenter(x,z)'),'random vegetation and rocks avoid the arrival plaza');
assert.ok(chunk.includes('fpInsideArrivalCityCenter(px,pz)'),'random caches avoid the arrival plaza');
assert.ok(chunk.includes('fpInsideArrivalCityCenter(wx,wz)'),'random waystones avoid the arrival plaza');
const spawnStart=html.indexOf('function fpSpawnCreatures(p){');
const spawnEnd=html.indexOf('\nfunction fpDiscoverCreature',spawnStart);
assert.ok(html.slice(spawnStart,spawnEnd).includes('fpInsideArrivalCityCenter(x,z)'),'wildlife does not spawn inside the starting city center');

const recordStart=html.indexOf('function fpMapRecordLocation(o){');
const recordEnd=html.indexOf('\nfunction fpMapMarkerColor',recordStart);
const record=html.slice(recordStart,recordEnd);
assert.ok(record.includes('o.returnPoint'),'discovered map records preserve approved building return-point status');
assert.ok(record.includes("o.data?.name||B[o.data?.t]?.n"),'named arrival hubs and facilities retain readable map labels');
const fullStart=html.indexOf('function fpMapDrawFull(){');
const fullEnd=html.indexOf('\nfunction fpDrawMap',fullStart);
const full=html.slice(fullStart,fullEnd);
assert.ok(full.includes("m.type==='building'&&m.deploymentApproved"),'fullscreen map routes to discovered approved buildings and mines');
assert.ok(full.includes("m.type==='waystone'&&(FP.explore.discoveredWaystones||[]).includes(m.id)"),'fullscreen map never routes to an undiscovered waystone');
const smallStart=html.indexOf('function fpDrawMap(){');
const smallEnd=html.indexOf('\nfunction fpReveal',smallStart);
const small=html.slice(smallStart,smallEnd);
assert.ok(small.includes("m.type==='building'&&m.deploymentApproved"),'small map routes to discovered approved buildings and mines');
assert.ok(small.includes('ctx.setLineDash([5,6])'),'small map draws the nearest-exit dotted route');
assert.ok(small.includes('for(const m of locs)'),'small map retains discovered pins after their terrain chunks unload');
assert.ok(small.includes('knownWaystones.has(m.id)'),'small map never routes to an undiscovered waystone');
assert.ok(small.includes('saved.deploymentApproved=!!(o.returnPoint'),'old discovered map pins are upgraded with current return-point eligibility');

const returns=html.slice(html.indexOf('function fpIsReturnBuilding'),html.indexOf('\nfunction fpAddBuilding'));
for(const type of ['res','habitat','clay','copper','iron','oil','nickel','uranium','coal'])assert.ok(returns.includes('"'+type+'"'),'approved return-building catalog includes '+type);
assert.ok(html.includes('(b.name||B[b.t]?.n||b.t)+". Hold INTERACT to return."'),'arrival hub interaction identifies the actual return point');
console.log('Stage 71 arrival-city and map-routing tests passed: deterministic plaza construction, safe spawn area, saved-position priority, physical return access, clutter-free city center, and discovered-only exit routing on both maps.');
