'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
const scripts=[...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(Boolean);
assert.ok(scripts.length,'game inline script exists');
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
const faunaStart=source.indexOf('const FAUNA=');
assert.ok(faunaStart>=0,'planet-specific fauna catalog exists');
const faunaEnd=source.indexOf('\n};',faunaStart);
assert.ok(faunaEnd>faunaStart,'fauna catalog closes cleanly');
const faunaDeclaration=source.slice(faunaStart,faunaEnd+3);
const context=vm.createContext({Math,Number,String,Object});
vm.runInContext([
 extractFunction('hashStr'),
 faunaDeclaration,
 extractFunction('fpWildlifeVisualProfile'),
 extractFunction('fpWildlifeFlightState'),
 extractFunction('fpSpeciesBehaviorSummary'),
 'globalThis.faunaIds=Object.values(FAUNA).flat().map(row=>({id:row[0],role:row[2]}));',
 'globalThis.profiles=globalThis.faunaIds.map(species=>fpWildlifeVisualProfile(species));',
 'globalThis.profilesAgain=globalThis.faunaIds.map(species=>fpWildlifeVisualProfile(species));'
].join('\n'),context);
const ids=context.faunaIds,profiles=context.profiles;
for(const species of ids){
 const behavior=context.fpSpeciesBehaviorSummary(species);
 assert.ok(typeof behavior==='string'&&behavior.length>25,species.id+' has a readable gallery behavior description');
 if(species.role==='predator')assert.match(behavior,/prey/i,species.id+' behavior explains predation');
 if(species.role==='herbivore')assert.match(behavior,/vegetation/i,species.id+' behavior explains grazing');
 if(species.role==='flying')assert.match(behavior,/flight/i,species.id+' behavior explains flight');
 if(species.role==='small')assert.match(behavior,/cover/i,species.id+' behavior explains hiding/cover');
 if(species.role==='rare')assert.match(behavior,/elusive/i,species.id+' behavior explains rare behavior');
}
assert.ok(source.includes('fpSpeciesBehaviorSummary(sp)')&&source.includes('<b>Behavior:</b>'),'the permanent research gallery displays an explicit behavior field');
assert.ok(source.includes('aria-label="Appearance of '),'the creature silhouette has an accessible appearance label');
const takeoff=context.fpWildlifeFlightState('flying','roaming',.18,.1);
assert.ok(takeoff.airborne&&takeoff.altitude>.18&&takeoff.altitude<2.1,'flying creatures take off with a smooth altitude transition');
const landing=context.fpWildlifeFlightState('flying','resting',2.1,.1);
assert.ok(!landing.airborne&&landing.altitude<2.1&&landing.altitude>.18,'flying creatures land with a smooth altitude transition');
assert.equal(context.fpWildlifeFlightState('herbivore','roaming',2,.1).altitude,0,'ground creatures remain on the surface');
assert.ok(ids.length>=30,'the fauna catalog contains a broad multi-biome species roster');
assert.ok(new Set(profiles.map(p=>p.silhouette)).size>=4,'species use at least four distinct deterministic body silhouettes');
assert.ok(new Set(profiles.map(p=>p.bodyScale.join(','))).size>=10,'species body proportions vary beyond role-only recoloring');
for(let i=0;i<profiles.length;i++){
 const p=profiles[i];
 assert.ok(p.tailLength>=.56&&p.tailLength<1.5,'species tail proportions remain bounded');
 assert.ok(p.crestCount>=2&&p.crestCount<=5,'dorsal crest count is bounded');
 assert.equal(p.mouthType,ids[i].role==='predator'?'fang':ids[i].role==='herbivore'?'grazing':'beak','mouth anatomy matches creature feeding role');
 assert.ok(p.markingCount>=2&&p.markingCount<=5,'individual species markings are bounded');
 assert.ok(['hoof','claw','pad'].includes(p.footStyle),'creature foot anatomy matches its role');
 assert.equal(JSON.stringify(p),JSON.stringify(context.profilesAgain[i]),'species visual profiles are deterministic');
 if(ids[i].role==='flying'){assert.ok(p.wingSpan>=1.08,'flying species receive a defined wing span');assert.equal(p.gillCount,0,'flying species do not receive inappropriate aquatic gills')}
 if(ids[i].role==='predator')assert.equal(p.footStyle,'claw','predators receive clawed feet');
}
assert.ok(profiles.some(p=>p.gillCount===3),'aquatic and shoreline species receive gill/fin anatomy');
assert.ok(profiles.some(p=>p.hornCount>=2),'horned species receive visible horn anatomy');
assert.ok(profiles.some(p=>p.antennaCount>=2),'small and unusual species receive sensory antennae');
const modelStart=source.lastIndexOf('fpCreatureModel=function(sp){');
const modelEnd=source.indexOf('\n};\nconst fpSpawnCreaturesStage45',modelStart);
assert.ok(modelStart>=0&&modelEnd>modelStart,'active procedural creature model exists');
const model=source.slice(modelStart,modelEnd);
for(const feature of ['profile.bodyScale','profile.headScale','jaw','snout','dark','pale','profile.markingCount','profile.crestCount','profile.hornCount','profile.gillCount','profile.antennaCount','profile.wingSpan','profile.footStyle','toe','wildlifeRig']){
 assert.ok(model.includes(feature),'creature model includes '+feature);
}
assert.ok(source.includes('function fpWildlifeOrientModel'),'creatures and remains use a shared spherical orientation helper');
assert.ok(extractFunction('fpCreateCorpseMesh').includes('fpGlobePoint'),'biological remains are positioned on the spherical surface');
assert.ok(extractFunction('fpCorpseUpdate').includes('fpGlobePoint'),'corpse fall animation stays attached to spherical terrain');
assert.ok(extractFunction('fpKillCreature').includes('yaw:c.surfaceYaw??0'),'corpse orientation preserves the animal surface heading');
assert.ok(extractFunction('fpWildlifeRestoreCreature').includes('flightAltitude'),'restored flying species initialize a smooth takeoff state');
class FakeVector{set(x,y,z){this.x=x;this.y=y;this.z=z}}
class FakeGroup{
 constructor(){this.children=[];this.userData={};this.position=new FakeVector();this.rotation={x:0,y:0,z:0};this.scale={set(){},setScalar(){}}}
 add(child){this.children.push(child);child.parent=this}
}
class FakeMesh{
 constructor(geometry,material){this.geometry=geometry;this.material=material;this.position=new FakeVector();this.rotation={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}};this.scale={set(){},setScalar(){}};this.userData={}}
}
class FakeGeometry{constructor(...args){this.args=args}}
class FakeMaterial{constructor(args){this.args=args}}
class FakeColor{constructor(value){this.value=value}multiplyScalar(){return this}}
const fakeThree={
 Group:FakeGroup,Mesh:FakeMesh,Color:FakeColor,MeshLambertMaterial:FakeMaterial,
 SphereGeometry:FakeGeometry,ConeGeometry:FakeGeometry,CylinderGeometry:FakeGeometry,
 BoxGeometry:FakeGeometry,OctahedronGeometry:FakeGeometry
};
const modelContext=vm.createContext({T:fakeThree,hashStr:context.hashStr,fpWildlifeVisualProfile:context.fpWildlifeVisualProfile});
vm.runInContext(source.slice(modelStart,modelEnd+3)+'\nglobalThis.makeCreature=fpCreatureModel;',modelContext);
for(const species of ids){
 const model=modelContext.makeCreature({id:species.id,role:species.role,size:1,color:0x88aacc});
 const rig=model.g.userData.wildlifeRig;
 assert.ok(model.g.children.length>=12,species.id+' has a detailed multi-part creature model');
 assert.ok(rig.body&&rig.head&&rig.snout&&rig.jaw&&rig.tail,species.id+' has complete core body and facial anatomy');
 assert.ok(rig.mouthFeatures.length>=1,species.id+' has species-appropriate teeth or beak');
 assert.equal(rig.eyes.length,2,species.id+' has a pair of visible eyes');
 assert.ok(rig.dorsal.length>=2,species.id+' has a species-specific dorsal profile');
 if(species.role==='predator')assert.ok(model.legs.every(leg=>leg.children.some(child=>child.children?.length>=5)),species.id+' has articulated clawed lower feet');
 if(species.role==='flying'){assert.ok(rig.wings&&rig.wings.children.length===2,species.id+' has paired articulated wings');for(const wing of rig.wings.children)assert.ok(wing.children.length>=5,species.id+' wing has membrane, spar and feather structures')}
 if(rig.profile.gillCount)assert.equal(rig.fins.length,2,species.id+' has paired aquatic fins');
 if(rig.profile.antennaCount)assert.ok(rig.antennae.length>=2,species.id+' has sensory antennae');
 if(species.role==='rare')assert.ok(rig.shell,species.id+' has a rare-species armor/shell feature');
}
assert.ok(model.includes('headPivot')&&model.includes('profile.bodyScale'),'creatures use articulated neck/head and species-specific body proportions');
assert.ok(model.includes('const chest=')&&model.includes('const rump=')&&model.includes('knees=[],feet=[]'),'creatures have separate chest, rump, and articulated knee anatomy');
assert.ok(model.includes('nostrils')&&model.includes('brows')&&model.includes('tailSegments'),'creatures have detailed faces and segmented tails');
const creatureUpdate=extractFunction('fpCreatureUpdate');
for(let trait=0;trait<8;trait++)assert.ok(creatureUpdate.includes('temperament==='+trait),'wildlife temperament '+trait+' has a distinct behavior branch');
assert.ok(creatureUpdate.includes('companion')&&creatureUpdate.includes('patrolRadius')&&creatureUpdate.includes('c.targetX=FP.x'),'social, territorial and curious behaviors have movement goals');
assert.ok(creatureUpdate.includes("c.state='fleeing'")&&creatureUpdate.includes("c.state='watching'")&&creatureUpdate.includes("c.state='resting'"),'cautious, alert and patient personalities affect behavior states');
const animate=extractFunction('fpWildlifeAnimate');
assert.ok(animate.includes('fpWildlifeOrientModel')&&animate.includes('fpWildlifeFlightState'),'living creatures update spherical heading and flight transitions');
assert.ok(model.includes('mesh.userData.baseScale={x:sx,y:sy,z:sz}'),'creature meshes retain their authored anatomical proportions');
assert.ok(animate.includes('rig.eyes[eye].userData.baseScale?.y')&&animate.includes('rig.body.userData.baseScale?.y'),'blinking and breathing preserve eye and body scale');
assert.ok(animate.includes('rig.headPivot.rotation.y')&&animate.includes('temperament===0')&&animate.includes('temperament===4'),'species temperament changes head movement and playful motion');
assert.ok(animate.includes('rig.knees')&&animate.includes('rig.tailPivot.rotation.y')&&animate.includes('rig.chest.scale.y'),'locomotion, tail behavior, and breathing are animated');
assert.ok(animate.includes('rig.ears')&&animate.includes('rig.wingMembranes'),'ear and wing details animate independently');
for(const feature of ['rig.jaw','rig.antennae','rig.dorsal','rig.fins','rig.wings','rig.legs']){
 assert.ok(animate.includes(feature),'species animation drives '+feature);
}
console.log('Stage 69 wildlife anatomy tests passed: deterministic biome-fauna profiles, varied silhouettes/proportions, eyes and jaw, horns, armor, markings, claws/hooves, antennae, aquatic gills/fins, flight wings, and animated appendages.');
