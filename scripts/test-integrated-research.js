'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const scripts=html.split('<script').slice(1).map(part=>part.slice(part.indexOf('>')+1).split('</script>')[0]).filter(code=>code.trim());
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:'index.html inline script '+(i+1)});
const techMatch=html.match(/const TECH\\s*=\\s*(\\{[\\s\\S]*?\\});/);
assert.ok(techMatch,'technology catalog exists');
const tech=vm.runInNewContext('('+techMatch[1]+')');
for(const id of ['vehicleEngineering','vehicleDynamics','surveyArray','exosuitMobility','xenogenomics','adaptiveEcology'])assert.ok(tech[id],'missing integrated research node '+id);
assert.equal(tech.vehicleDynamics.req,'vehicleEngineering');
assert.equal(tech.exosuitMobility.req,'surveyArray');
assert.equal(tech.adaptiveEcology.req,'xenogenomics');
assert.equal(tech.vehicleEngineering.tree,'vehicles');
assert.equal(tech.surveyArray.tree,'exploration');
assert.equal(tech.xenogenomics.tree,'biology');
for(const id of ['vehicle_rover','vehicle_buggy','vehicle_armored','vehicle_hover'])assert.ok(tech[id],'legacy vehicle technology retained for old saves');
function extract(name){
 const start=html.indexOf('function '+name+'(');assert.notEqual(start,-1,'helper exists '+name);
 const open=html.indexOf('{',start);let depth=0,quote=null,escape=false;
 for(let i=open;i<html.length;i++){
  const ch=html[i];
  if(quote){if(escape)escape=false;else if(ch==='\\')escape=true;else if(ch===quote)quote=null;continue}
  if(ch==="'"||ch==='"'||ch===String.fromCharCode(96)){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('Unclosed function '+name);
}
const context=vm.createContext({Math,Number});
const names=['researchLevelClamp','vehicleResearchSpeedMultiplier','vehicleResearchHandlingMultiplier','scannerResearchMultiplier','exosuitResearchMultiplier','biologyResearchReward','adaptiveEcologyMultiplier'];
vm.runInContext(names.map(extract).join('\n'),context);
assert.equal(context.vehicleResearchSpeedMultiplier(0),1);
assert.equal(context.vehicleResearchSpeedMultiplier(2),1.1);
assert.equal(context.vehicleResearchHandlingMultiplier(2),1.1);
assert.equal(context.scannerResearchMultiplier(2),1.24);
assert.equal(context.exosuitResearchMultiplier(2),1.08);
assert.equal(context.biologyResearchReward(25,2),30);
assert.equal(context.biologyResearchReward(50,1),55);
assert.equal(context.adaptiveEcologyMultiplier(2),1.16);
assert.equal(context.researchLevelClamp(99),2,'research effects respect their max level');
assert.ok(html.includes('["Vehicle Engineering","vehicles","military"]'));
assert.ok(html.includes('["Exploration Equipment","exploration","science"]'));
assert.ok(html.includes('["Biological Research","biology","science"]'));
assert.ok(html.includes('tree==="vehicles"&&k.startsWith("vehicle_")'),'legacy vehicle unlocks stay hidden to avoid duplicate Garage purchases');
assert.ok(html.includes('["military","shipweapons","defense","vehicles"]'),'vehicle engineering spends existing military research points');
assert.ok(html.includes('vehicleResearchSpeedMultiplier(techLevel("vehicleEngineering"))'),'vehicle research changes actual vehicle speed and acceleration');
assert.ok(html.includes('vehicleResearchHandlingMultiplier(techLevel("vehicleDynamics"))'),'vehicle research changes actual steering and traction');
assert.ok(html.includes('scannerResearchMultiplier(techLevel("surveyArray"))'),'survey research changes actual scanner range and speed');
assert.ok(html.includes('exosuitResearchMultiplier(techLevel("exosuitMobility"))'),'exosuit research changes actual movement speed');
assert.ok(html.includes('biologyResearchReward(sp.role===\\'rare\\'?50:25,techLevel(\\'xenogenomics\\'))'),'biology research changes actual sample rewards');
assert.ok(html.includes('adaptiveEcologyMultiplier(techLevel("adaptiveEcology"))'),'ecology research changes actual reproduction conditions');
console.log('Stage 57 integrated research tests passed: vehicle, exploration, and biology branches; prerequisites; specialization/currency; real gameplay effects; and legacy vehicle-save compatibility.');
