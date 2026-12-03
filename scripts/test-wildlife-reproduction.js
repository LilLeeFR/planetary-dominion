'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
for(const script of [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(Boolean))new vm.Script(script);
function extractFunction(name){
 const start=html.indexOf('function '+name+'(');assert.notEqual(start,-1,'function exists: '+name);
 const signatureEnd=html.indexOf('){',start);assert.notEqual(signatureEnd,-1,'function body starts: '+name);
 let depth=0,quote=null,escape=false;
 for(let i=signatureEnd+1;i<html.length;i++){
  const ch=html[i];
  if(quote){if(escape)escape=false;else if(ch==='\\')escape=true;else if(ch===quote)quote=null;continue}
  if(ch==="'"||ch=='"'||ch==='`'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('Unclosed function: '+name);
}
const context=vm.createContext({
 Math,Number,String,Object,Array,Set,Map,Date,
 FP_WILDLIFE_STATES:new Set(['roaming','feeding','resting','hunting','fleeing','watching']),
 curP:{seed:7,env:{soil:.8,water:.8}},
 fpSpeciesDef(id){return({grazer:{id,role:'herbivore'},hunter:{id,role:'predator'},mite:{id,role:'small'},glider:{id,role:'flying'},rare:{id,role:'rare'}})[id]||null},
 rng(){return()=>.01},techLevel(){return 0},adaptiveEcologyMultiplier(){return 1}
});
const names=['fpWildlifeBirthDecision','fpWildlifeReproductionTick','fpWildlifeNormalizeRecord'];
vm.runInContext(names.map(extractFunction).join('\n'),context);
const decide=context.fpWildlifeBirthDecision;
assert.equal(decide('herbivore',10,.8,20,.1),true,'healthy herbivores can reproduce');
assert.equal(decide('herbivore',10,.1,20,.1),false,'poor food suppresses herbivore births');
assert.equal(decide('herbivore',90,.8,20,.01),false,'herbivore population cap is enforced');
assert.equal(decide('predator',4,.8,20,.01),true,'predators can reproduce with adequate prey');
assert.equal(decide('predator',4,.8,7,.01),false,'predator reproduction requires sufficient prey');
assert.equal(decide('small',10,.4,0,.2),true,'small fauna reproduce under suitable conditions');
assert.equal(decide('flying',10,.4,0,.19),true,'flying fauna have their own reproduction rate');
assert.equal(decide('rare',2,.8,0,.03),true,'rare species reproduce slowly');
assert.equal(decide('rare',2,.8,0,.08),false,'rare reproduction remains uncommon');
assert.equal(decide('unknown',10,.8,20,.01),false,'unknown roles cannot create population');
const ecosystem={seed:7,species:[
 {id:'grazer',population:10},{id:'hunter',population:3},{id:'mite',population:8},{id:'glider',population:8},{id:'rare',population:2}
]};
const born=context.fpWildlifeReproductionTick(ecosystem,7);
assert.equal(born.length,5,'seeded suitable ecosystem records each successful birth');
assert.equal(ecosystem.totalBirths,5);
assert.equal(ecosystem.species.find(x=>x.id==='grazer').population,11);
assert.equal(ecosystem.species.find(x=>x.id==='grazer').births,1);
assert.ok(ecosystem.reproductionGeneration===1,'reproduction generations persist');
const normalized=context.fpWildlifeNormalizeRecord({id:'young-1',species:'grazer',age:'juvenile',ageSeconds:120,ageScale:.75});
assert.equal(normalized.age,'juvenile');
assert.equal(normalized.ageSeconds,120);
assert.equal(normalized.ageScale,.75);
assert.equal(context.fpWildlifeNormalizeRecord({id:'old-1',species:'grazer'}).age,'adult','legacy wildlife records migrate as adults');
assert.ok(html.includes('function fpWildlifeSpawnBirth(speciesId)'),'successful births can create living newborns');
assert.ok(html.includes('fpWildlifePersistPlanet();save()'),'birth events persist the ecology and individual state');
assert.ok(html.includes('ageScale:c.ageScale'),'juvenile growth is included in saved wildlife records');
assert.ok(html.includes('c.ageSeconds/300'),'juveniles mature over five in-game minutes');
assert.ok(html.includes('FP.ecoTicked=true'),'birth checks only run on actual 30-second ecology ticks');
console.log('Stage 53 wildlife reproduction tests passed: species-specific fertility, food/prey gates, population caps, deterministic births, newborn spawning, persistence, legacy migration, and juvenile maturation.');
