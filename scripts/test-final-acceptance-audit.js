'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

const html=fs.readFileSync('index.html','utf8');
const standalone=fs.readFileSync('index.html.html','utf8');
const workflow=fs.readFileSync('.github/workflows/validate-game.yml','utf8');
const traceability=fs.readFileSync('MASTER_PROMPT_REQUIREMENT_TRACEABILITY.md','utf8');
const acceptance=fs.readFileSync('MASTER_PROMPT_ACCEPTANCE.md','utf8');
const handoff=fs.readFileSync('CHATGPT_HANDOFF.md','utf8');
const packageJson=JSON.parse(fs.readFileSync('package.json','utf8'));

assert.equal(standalone,html,'downloadable standalone HTML must exactly match the current game source');
const inline=html.split('<script').slice(1).map(part=>part.slice(part.indexOf('>')+1).split('</script>')[0]).filter(code=>code.trim());
assert.ok(inline.length>0,'the delivered HTML contains inline game code');
for(let i=0;i<inline.length;i++)new vm.Script(inline[i],{filename:'index.html inline script '+(i+1)});

const ciScripts=workflow.split('\n').map(line=>line.trim()).filter(line=>line.startsWith('run: node scripts/')).map(line=>line.slice('run: node '.length));
assert.ok(ciScripts.length>=35,'the comprehensive CI regression suite remains registered');
assert.equal(new Set(ciScripts).size,ciScripts.length,'CI does not run duplicate script paths');
for(const path of ciScripts)assert.ok(fs.existsSync(path),'CI references a missing script: '+path);
for(const required of [
 'scripts/validate-game.js','scripts/test-browser-smoke.js','scripts/test-postgres-integration.js',
 'scripts/test-universal-controls.js','scripts/test-websocket-heartbeat.js',
 'scripts/test-performance-optimization.js','scripts/test-master-prompt-acceptance.js',
 'scripts/test-master-prompt-traceability.js'
])assert.ok(ciScripts.includes(required),'final acceptance requires '+required);

const sections=traceability.split('\n').filter(line=>line.startsWith('## ')&&/^\d+\./.test(line.slice(3))).map(line=>Number(line.slice(3).split('.')[0]));
assert.equal(sections.length,30,'traceability has exactly 30 master-prompt sections');
for(let n=1;n<=30;n++)assert.ok(sections.includes(n),'traceability includes requirement '+n);
const requirementBlocks=traceability.split('\n').reduce((blocks,line)=>{
 if(line.startsWith('## ')&&/^\d+\./.test(line.slice(3)))blocks.push('');
 else if(blocks.length)blocks[blocks.length-1]+='\n'+line;
 return blocks;
},[]);
for(let i=0;i<requirementBlocks.length;i++)assert.ok(['[PASS]','[CODED]','[LIMIT]','[BLOCKED]','[INTENTIONAL]'].some(status=>requirementBlocks[i].includes(status)),'requirement '+(i+1)+' has an explicit status');

const section=(n)=>traceability.split(new RegExp('(?=^## '+n+'\\. )','m')).find(block=>block.startsWith('## '+n+'.'))||'';
const completionRule=section(29);
assert.ok(completionRule.includes('[PASS] Every numbered section in the master prompt is represented here with an explicit status.'),'Requirement 29 verifies complete numbered-section traceability');
assert.ok(completionRule.includes('[PASS] Known limitations and external blockers are stated instead of being reported as completed.'),'Requirement 29 explicitly preserves known limitations and blockers');
assert.ok(completionRule.includes('[CODED] Final sign-off remains conditional on the blocked real-device/production tests and human visual review.'),'Requirement 29 keeps final sign-off conditional');
const commandRule=section(30);
assert.ok(commandRule.includes('[PASS] No game implementation began before the exact START CODING command was given.'),'Requirement 30 records the exact coding authorization restriction');
assert.ok(commandRule.includes('[PASS] Subsequent development has been performed against the existing repository and preserved project history.'),'Requirement 30 confirms continuity of the existing project');
for(const term of ['Physical iPad Safari testing','Physical Xbox controller testing','two-device multiplayer','production PostgreSQL','Full manual desktop playthrough']) {
 assert.ok(traceability.includes(term),'traceability retains external blocker: '+term);
}
for(const term of ['Physical iPad Safari','Physical Xbox','production PostgreSQL','two-device multiplayer']) {
 assert.ok(acceptance.includes(term)||acceptance.includes(term.replace('Physical ','physical ')),'acceptance matrix retains blocker: '+term);
}
assert.ok(handoff.includes('Stage 78'),'handoff includes this final acceptance audit');
assert.ok(packageJson.engines&&packageJson.engines.node,'Node runtime requirement is declared');
assert.ok(fs.existsSync('server.js')&&fs.existsSync('render.yaml'),'backend and Render deployment configuration are present');
console.log('Final acceptance audit passed: source/standalone HTML parity, inline JavaScript syntax, all '+ciScripts.length+' CI script paths, 30 classified master-prompt sections, external sign-off blockers, handoff, backend and Render configuration.');
