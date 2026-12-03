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
class FakeVector{set(x,y,z){this.x=x;this.y=y;this.z=z}}
class FakeGroup{
 constructor(){this.children=[];this.userData={};this.position=new FakeVector();this.rotation={x:0,y:0,z:0,order:'XYZ'};this.scale={set(){},setScalar(){}};this.visible=true;this.parent=null}
 add(child){this.children.push(child);child.parent=this}
 traverse(fn){fn(this);for(const child of this.children)child.traverse?child.traverse(fn):fn(child)}
}
class FakeMesh{
 constructor(geometry,material){this.geometry=geometry;this.material=material;this.position=new FakeVector();this.rotation={x:0,y:0,z:0,order:'XYZ'};this.scale={set(){},setScalar(){}};this.userData={};this.visible=true;this.parent=null}
 traverse(fn){fn(this)}
}
class FakeGeometry{constructor(...args){this.args=args}dispose(){this.disposed=true}}
class FakeMaterial{constructor(args){this.args=args}dispose(){this.disposed=true}}
const T={
 Group:FakeGroup,Mesh:FakeMesh,
 MeshStandardMaterial:FakeMaterial,MeshBasicMaterial:FakeMaterial,
 CapsuleGeometry:FakeGeometry,CylinderGeometry:FakeGeometry,
 SphereGeometry:FakeGeometry,BoxGeometry:FakeGeometry
};
const FP={avatar:null,avatarRig:null,active:true,vehicle:null,x:0,y:1.72,z:5,yaw:0,vx:0,vz:0,run:false,grounded:true,clock:0};
const fpGrp={children:[],add(mesh){this.children.push(mesh);mesh.parent=this},remove(mesh){const i=this.children.indexOf(mesh);if(i>=0)this.children.splice(i,1);mesh.parent=null}};
const create=new Function('T','FP','fpGrp',extractFunction('fpCreatePlayerAvatar')+';return fpCreatePlayerAvatar;')(T,FP,fpGrp);
const update=new Function('FP',extractFunction('fpUpdatePlayerAvatar')+';return fpUpdatePlayerAvatar;')(FP);
const avatar=create();
assert.ok(avatar&&FP.avatar===avatar,'player avatar is created and registered');
assert.ok(avatar.children.length>=12,'avatar contains a complete multi-part suit body');
assert.ok(FP.avatarRig.torso&&FP.avatarRig.leftArm&&FP.avatarRig.rightArm&&FP.avatarRig.leftLeg&&FP.avatarRig.rightLeg,'avatar exposes torso, both arms, and both legs');
assert.ok(fpGrp.children.includes(avatar),'avatar is part of the physical planetary scene');
FP.x=12;FP.y=4.72;FP.z=-8;FP.yaw=.7;FP.vx=4;FP.vz=0;FP.run=true;FP.grounded=true;FP.clock=.3;
update(1/60);
assert.equal(avatar.position.x,12,'avatar follows player world x');
assert.equal(avatar.position.y,3,'avatar follows the player grounded/jump height');
assert.equal(avatar.position.z,-8,'avatar follows player world z');
assert.equal(avatar.rotation.y,.7,'avatar follows player heading');
assert.ok(avatar.visible,'avatar remains visible during on-foot exploration');
assert.notEqual(FP.avatarRig.leftArm.rotation.x,0,'arms animate during locomotion');
assert.notEqual(FP.avatarRig.leftLeg.rotation.x,0,'legs animate during locomotion');
FP.grounded=false;update(1/60);
assert.equal(FP.avatarRig.leftLeg.rotation.x,-.2,'avatar legs react to jumping/falling');
FP.vehicle={type:'rover'};update(1/60);
assert.equal(avatar.visible,false,'avatar is hidden while the player is inside a vehicle');
FP.vehicle=null;FP.active=false;update(1/60);
assert.equal(avatar.visible,false,'avatar is hidden outside first-person exploration');
const enter=extractFunction('enterFirstPerson');
assert.ok(enter.includes('fpCreatePlayerAvatar()'),'first-person entry creates the avatar after terrain setup');
assert.ok(source.includes('FP.clock+=dt;fpUpdatePlayerAvatar(dt);'),'the main exploration update animates the avatar');
assert.ok(source.includes('if(FP.avatar)FP.avatar.visible=false;'),'vehicle entry hides the on-foot avatar');
assert.ok(source.includes('if(FP.avatar)FP.avatar.visible=true;'),'vehicle exit restores the on-foot avatar');
assert.ok(source.includes('FP.active=false;if(FP.avatar)FP.avatar.visible=false;'),'leaving exploration hides the avatar');
const previousAvatar=FP.avatar;
const replacement=create();
assert.notEqual(replacement,previousAvatar,'re-entering exploration creates a fresh avatar rig');
assert.equal(fpGrp.children.filter(child=>child===previousAvatar).length,0,'re-entering exploration removes the previous rig from the scene');
assert.equal(fpGrp.children.filter(child=>child===replacement).length,1,'only one active avatar rig remains in the scene');
console.log('Stage 70 player-avatar tests passed: full suit model construction, scene integration, position/heading synchronization, walk/run/jump animation, and vehicle/exit visibility.');
