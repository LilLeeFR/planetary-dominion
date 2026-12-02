const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const html=fs.readFileSync("index.html","utf8");
const scripts=html.split("<script").slice(1).map(part=>part.slice(part.indexOf(">")+1).split("</script>")[0]).filter(code=>code.trim());
assert.ok(scripts.length,"game inline script exists");
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:"index.html inline script "+(i+1)});
function extractFunction(name){
 const start=html.indexOf("function "+name+"(");assert.notEqual(start,-1,"function exists: "+name);
 const signatureEnd=html.indexOf("){",start);assert.notEqual(signatureEnd,-1,"function body starts: "+name);
 let depth=0,quote=null,escape=false;
 for(let i=signatureEnd+1;i<html.length;i++){
  const ch=html[i];
  if(quote){if(escape)escape=false;else if(ch.charCodeAt(0)===92)escape=true;else if(ch===quote)quote=null;continue}
  if(ch==="'"||ch==='"'||ch.charCodeAt(0)===96){quote=ch;continue}
  if(ch==="{")depth++;
  if(ch==="}"&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error("Unclosed function: "+name);
}
const context=vm.createContext({\n FP_BIO_RESEARCH_VERSION:2,
 Date,Math,Number,String,Object,Array,Set,Map,FP_BIO_RESEARCH_VERSION:2,
 fpSpeciesDef(id){const defs={grazer:{id:"grazer",name:"Meadow Grazer",role:"herbivore",desc:"A gentle grazer.",food:"grass",size:1,color:123},flyer:{id:"flyer",name:"Meadow Kite",role:"flying",desc:"A flying hunter.",food:"insects",size:1,color:456},predator:{id:"predator",name:"Longgrass Fang",role:"rare",desc:"A rare predator.",food:"herbivores",size:1,color:789}};return defs[id]||null},
 fpSavePosition(){},fpUpdateBioMissions(){},save(){},hud(){},say(){},uiTone(){},cfg:{audio:false},
 PT:{grass:{n:"Grassland"}},curP:{id:1,name:"Test Planet",type:"grass"}
});
const names=["fpBioResearchRecordNormalize","fpBioRecords","fpBioMissionStore","fpBioUniqueDiscoveredSpecies","fpBioMigrateLegacyMissionClaims","fpBioMissionCatalog","fpBioMissionStatus","fpBioSampleEligibility","fpCollectBiologicalSample","fpUpdateBioMissions"];
vm.runInContext(names.map(extractFunction).join("\n"),context);
context.S={
 bioResearch:[],bioResearchPoints:0,
 ecosystems:{
  1:{species:[{id:"grazer",discovered:true},{id:"flyer",discovered:true}]},
  2:{species:[{id:"grazer",discovered:true},{id:"predator",discovered:true}]}
 },
 exploration:{1:{scannedSpecies:["grazer"]},2:{scannedSpecies:[]}},
 bioMissions:{"sample-1-grazer":{claimed:true,completedAt:100},"gallery-1":{claimed:true,completedAt:200}}
};
context.world={planets:[{id:1,name:"Test Planet"},{id:2,name:"Second Planet"}]};
let missions=context.fpBioMissionCatalog();
const sampleMissions=missions.filter(m=>m.type==="sample");
assert.equal(sampleMissions.length,3,"a species gets one sample objective globally, not one per planet");
assert.equal(sampleMissions.map(m=>m.id).sort().join(","),"sample-flyer,sample-grazer,sample-predator");
assert.equal(missions.filter(m=>m.type==="scan").length,4,"scan objectives remain planet-specific");
const gallery=missions.find(m=>m.type==="gallery");
assert.equal(gallery.id,"gallery-global-v2");
assert.equal(gallery.target,3,"gallery target counts unique discovered species");
assert.equal(context.S.bioMissions["sample-grazer"].claimed,true,"legacy claimed sample mission migrates without a duplicate payout");
assert.equal(context.S.bioMissions["gallery-global-v2"].claimed,true,"legacy gallery reward migrates without a duplicate payout");
context.S.bioResearch=[{species:"grazer",name:"Meadow Grazer",planetId:1,researchPoints:25,sampleCollectedAt:123}];
assert.equal(context.fpBioMissionStatus(sampleMissions.find(m=>m.species==="grazer")).complete,true);
assert.equal(context.fpBioMissionStatus(gallery).progress,1,"gallery progress counts researched unique species");
assert.equal(context.fpBioResearchRecordNormalize({species:"unknown"}),null,"unknown species records are rejected");
assert.equal(context.fpBioResearchRecordNormalize({species:"grazer",researchPoints:999999}).researchPoints,10000,"legacy research values are bounded");
context.S.bioResearch=[];
context.S.bioResearchPoints=0;
const remains={id:"corpse-1",creatureId:"grazer-individual-1",species:"grazer",expiresAt:Date.now()+60000,sampled:false};
context.FP={active:true,explore:{scannedCreatures:["grazer-individual-1"],remains:[remains]},ecosystem:{species:[{id:"grazer",firstSeen:123}]}};
const corpse={id:"corpse-1",species:"grazer",sampled:false,record:{...remains}};
assert.equal(context.fpBioSampleEligibility(corpse).ok,true,"only scanned, live, unsampled remains are eligible");
context.fpCollectBiologicalSample(corpse);
assert.equal(context.S.bioResearch.length,1);
assert.equal(context.S.bioResearchPoints,102,"sample and eligible legacy mission rewards are credited exactly once");
const pointsAfterMissionCompletion=context.S.bioResearchPoints;
context.fpUpdateBioMissions();
assert.equal(context.S.bioResearchPoints,pointsAfterMissionCompletion,"reopening/updating missions cannot pay claimed rewards twice");
assert.equal(context.S.bioResearch[0].planetId,1);
assert.equal(context.FP.explore.remains[0].sampled,true,"sampled state persists to the saved remains record");
assert.equal(context.fpBioSampleEligibility(corpse).ok,false,"the same remains cannot be sampled twice");
const unscanned={id:"corpse-2",species:"flyer",sampled:false,record:{id:"corpse-2",creatureId:"flyer-individual",species:"flyer",expiresAt:Date.now()+60000}};
context.FP.explore.remains.push({...unscanned.record,sampled:false});
assert.equal(context.fpBioSampleEligibility(unscanned).ok,false,"an unscanned individual cannot provide a sample");
const expired={id:"corpse-3",species:"flyer",sampled:false,record:{id:"corpse-3",creatureId:"flyer-individual",species:"flyer",expiresAt:Date.now()-1}};
context.FP.explore.remains.push({...expired.record,sampled:false});
context.FP.explore.scannedCreatures.push("flyer-individual");
assert.equal(context.fpBioSampleEligibility(expired).ok,false,"expired remains cannot be sampled");
const mismatched={id:"corpse-5",species:"flyer",sampled:false,record:{id:"corpse-5",creatureId:"different-individual",expiresAt:Date.now()+60000}};
context.FP.explore.remains.push({id:"corpse-5",creatureId:"actual-individual",species:"flyer",expiresAt:Date.now()+60000,sampled:false});
context.FP.explore.scannedCreatures.push("different-individual");
assert.equal(context.fpBioSampleEligibility(mismatched).ok,false,"mismatched remains identity cannot be sampled");
const missingExpiry={id:"corpse-6",species:"flyer",sampled:false,record:{id:"corpse-6",creatureId:"missing-expiry-individual",species:"flyer"}};
context.FP.explore.remains.push({id:"corpse-6",creatureId:"missing-expiry-individual",species:"flyer",sampled:false});
context.FP.explore.scannedCreatures.push("missing-expiry-individual");
assert.equal(context.fpBioSampleEligibility(missingExpiry).ok,false,"remains without a valid expiry are rejected");
context.S.bioResearch=[{species:"predator",name:"Longgrass Fang",planetId:1,researchPoints:50,sampleCollectedAt:1}];
const duplicate={id:"corpse-4",species:"predator",sampled:false,record:{id:"corpse-4",creatureId:"predator-individual",species:"predator",expiresAt:Date.now()+60000}};
context.FP.explore.remains.push({...duplicate.record,sampled:false});
context.FP.explore.scannedCreatures.push("predator-individual");
assert.equal(context.fpBioSampleEligibility(duplicate).ok,false,"already researched species cannot pay out a second sample reward");
for(const required of ["FP.explore.scannedCreatures","fpBioSampleEligibility(c)","gallery-global-v2","id:'sample-'+item.sp.id","fpBioUniqueDiscoveredSpecies()"])assert.ok(html.includes(required),"missing Stage 48 integration: "+required);
const scanner=extractFunction("fpScannerTarget");
assert.ok(scanner.includes("for(const c of FP.creatures)"),"scanner targets active animal entities only");
assert.ok(scanner.includes("c.alive===false")&&scanner.includes("c.mesh.visible"),"scanner excludes dead or unloaded creatures");
console.log("Stage 48 biological research regression tests passed: legacy migration, unique mission rewards, animal-only scanner, exact-individual scan gating, physical remains eligibility, sample persistence, and duplicate/expired reward prevention.");
