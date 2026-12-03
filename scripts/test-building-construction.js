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
class FakeVector{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this}}
class FakeGroup{
 constructor(){this.children=[];this.position=new FakeVector();this.quaternion={copy(v){this.value=v;return this}};this.rotation={x:0,y:0,z:0};this.scale={value:1,setScalar(v){this.value=v}};this.userData={};this.parent=null}
 add(child){this.children.push(child);child.parent=this}
 remove(child){this.children=this.children.filter(x=>x!==child);child.parent=null}
 traverse(fn){fn(this);for(const child of this.children)child.traverse?child.traverse(fn):fn(child)}
}
class FakeMesh extends FakeGroup{constructor(geometry,material){super();this.geometry=geometry;this.material=material}}
class FakeGeometry{constructor(...args){this.args=args}dispose(){this.disposed=true}}
class FakeMaterial{constructor(args){this.args=args;this.opacity=args.opacity??1}dispose(){this.disposed=true}}
const T={Group:FakeGroup,Mesh:FakeMesh,MeshBasicMaterial:FakeMaterial,BoxGeometry:FakeGeometry,CylinderGeometry:FakeGeometry,OctahedronGeometry:FakeGeometry};
const plGrp=new FakeGroup(),constructionAnimations=[];
const start=new Function('T','plGrp','constructionAnimations',extractFunction('fpStartBuildingConstruction')+';return fpStartBuildingConstruction;')(T,plGrp,constructionAnimations);
const update=new Function('plGrp','constructionAnimations',extractFunction('updateBuildingConstruction')+';return updateBuildingConstruction;')(plGrp,constructionAnimations);
const building=new FakeGroup();building.position.set(1,2,3);building.scale.value=1;
start(building,{h:1.5},1.1);
assert.equal(constructionAnimations.length,1,'new building registers a construction animation');
assert.equal(plGrp.children.length,1,'a holographic scaffold is added to the planet scene');
assert.ok(building.scale.value<.2,'new building begins in an assembly state');
const item=constructionAnimations[0];
update(0);
assert.equal(item.elapsed,0,'construction pauses when simulation delta is zero');
update(1.2);
assert.ok(item.elapsed>0&&item.elapsed<item.duration,'construction advances with live simulation time');
assert.ok(building.scale.value>.2&&building.scale.value<1.1,'building visibly assembles toward its final scale');
assert.ok(item.scaffold.rotation.y>0,'construction scaffold rotates during assembly');
update(1.2);
assert.equal(constructionAnimations.length,0,'completed construction animation is removed');
assert.equal(plGrp.children.length,0,'completed scaffold is removed from the planet scene');
assert.equal(building.scale.value,1.1,'completed building reaches its intended final scale');
assert.ok(source.includes('pendingBuildingAnimations.add(b.id)'),'new buildings are queued for one-time construction animation');
assert.ok(extractFunction('startWorld').includes('pendingBuildingAnimations.clear()')&&extractFunction('startWorld').includes('constructionAnimations.length=0'),'switching or loading worlds clears stale construction animations');
assert.ok(extractFunction('mk').includes('fpStartBuildingConstruction'),'building model creation starts the assembly effect');
assert.ok(source.includes('updateBuildingConstruction(live?dt:0)'),'construction animation obeys simulation pause state');
assert.ok(source.includes('wireframe:true')&&source.includes('OctahedronGeometry(.09,0)'),'construction uses a holographic scaffold and animated assembly drone');
console.log('Stage 71 construction tests passed: pending new-build tracking, holographic scaffold, assembly scale animation, drone motion, pause behavior, cleanup, and final model scale.');
