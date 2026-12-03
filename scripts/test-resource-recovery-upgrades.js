'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const scripts=html.split('<script').slice(1).map(part=>part.slice(part.indexOf('>')+1).split('</script>')[0]).filter(code=>code.trim());
for(const script of scripts)new vm.Script(script);
function extract(name){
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
 throw new Error('Unclosed function '+name);
}
const context=vm.createContext({Math,Number});
vm.runInContext(extract('fpSalvageRewardAmount'),context);
const reward=context.fpSalvageRewardAmount;
assert.equal(reward(4,0),4,'base POI rewards are unchanged without the upgrade');
assert.equal(reward(4,1),5,'level one increases a four-unit cache reward by at least 20%');
assert.equal(reward(5,2),7,'level two increases a five-unit cache reward by at least 40%');
assert.equal(reward(5,3),8,'level three increases a five-unit cache reward by at least 60%');
assert.equal(reward(0,3),0,'zero rewards remain zero');
assert.equal(reward(5,99),8,'upgrade level is safely capped at level three');
assert.equal(reward(-4,2),0,'negative reward inputs cannot mint resources');
const defs=html.slice(html.indexOf('const EXPLORATION_UPGRADES='),html.indexOf('// Stage 20: equipment-panel pause'));
assert.ok(defs.includes('salvageYield:{name:"Field Salvage Reclaimer"'),'the upgrade is available in the saved exploration-upgrade catalog');
assert.ok(defs.includes('max:3,base:80'),'the upgrade has three purchasable levels and a defined cost');
const interact=extract('fpInteract');
assert.ok(interact.includes('fpSalvageRewardAmount(baseAmount,explorationUpgradeLevel("salvageYield"))'),'searchable POI rewards apply the purchased upgrade');
assert.ok(interact.includes('FP.explore.claimedPOIs.push(nearest.id)'),'one-time cache claims remain protected against duplicate rewards');
assert.ok(html.includes('window.buyExplorationUpgrade=function(id)'),'existing purchase flow persists upgrade levels and spends research points');
assert.ok(html.includes('S.explorationUpgrades[id]=lvl+1'),'purchased salvage levels are saved to the civilization');
console.log('Stage 56 resource recovery tests passed: base reward preservation, 20% per-level salvage bonus, level cap, invalid-input safety, research-point purchase/persistence, and one-time POI claims.');
