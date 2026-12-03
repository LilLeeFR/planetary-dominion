'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1].trim()).filter(Boolean);
assert.ok(scripts.length,'game inline scripts exist');
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:'index.html inline script '+(i+1)});
function extract(name){
 const start=html.indexOf('function '+name+'(');
 assert.ok(start>=0,'missing '+name);
 const open=html.indexOf('{',start);let depth=0,quote=null,escaped=false,line=false,block=false;
 const tick=String.fromCharCode(96);
 for(let i=open;i<html.length;i++){
  const ch=html[i],next=html[i+1];
  if(line){if(ch==='\n')line=false;continue}
  if(block){if(ch==='*'&&next==='/'){block=false;i++}continue}
  if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){line=true;i++;continue}
  if(ch==='/'&&next==='*'){block=true;i++;continue}
  if(ch==='"'||ch==="'"||ch===tick){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('unclosed '+name);
}
const poll=extract('pollController');
const panel=extract('controlsPanel');
assert.ok(html.includes('navigator.getGamepads'),'standard Gamepad API is polled');
assert.ok(html.includes('const gpDead=v=>{const d=INPUT_PREFS.deadzone;'),'controller deadzone is configurable');
assert.ok(html.includes('INPUT_PREF_DEFAULTS={touchLook:1.0,mouseLook:1.0,controllerLook:1.0,deadzone:.18}'),'input preference defaults exist');
assert.ok(html.includes('localStorage.setItem(INPUT_PREF_KEY,JSON.stringify(INPUT_PREFS))'),'input preferences persist locally');
assert.ok(html.includes('fpJoystick.addEventListener("pointerdown"')&&html.includes('fpJoystick.addEventListener("pointercancel",fpJoyEnd)'),'touch joystick captures and safely releases pointer input');
assert.ok(html.includes('document.getElementById("fpJump").addEventListener("pointerdown"'),'touch jump control is wired');
assert.ok(poll.includes('if(gpEdge(gp,0)){if(view==="fp")fpJumpAction();else gpAction()}'),'A activates/jumps');
assert.ok(poll.includes('if(gpEdge(gp,1)){if(view==="fp"){fpReturnHoldStop();say("Controller B cannot leave exploration.') ,'B cannot bypass first-person return restrictions');
assert.ok(poll.includes('gpButtons(gp,2)&&!GP.prev[2])fpReturnHoldStart("controller")'),'held X begins proximity-checked return');
assert.ok(poll.includes('FP.scan.active=!!(gpButtons(gp,4)&&gpButtons(gp,5))'),'LB+RB scan is wired');
assert.ok(poll.includes('if(gpEdge(gp,11)&&view==="fp")switchWeapon()'),'R3 switches weapon');
assert.ok(poll.includes('if(gpEdge(gp,10)){GP.uiFocus=!GP.uiFocus;'),'L3 toggles UI focus');
assert.ok(poll.includes('gpMoveFocus(-1)')&&poll.includes('gpMoveFocus(1)'),'D-pad and UI navigation move focus');
assert.ok(panel.includes('TOUCHSCREEN')&&panel.includes('XBOX CONTROLLER')&&panel.includes('COMPUTER'),'all three device guides exist');
assert.ok(panel.includes('cannot leave first-person exploration'),'Xbox B instructions match the implementation');
assert.ok(panel.includes('hold beside a landed Pioneer or discovered waystone to return'),'Xbox X return instructions match the implementation');
assert.ok(!panel.includes('B:</b> attempt return from first-person'),'outdated B-to-return instruction is removed');
assert.ok(panel.includes('W / S')&&panel.includes('Mouse movement'),'computer controls are documented');
assert.ok(panel.includes('Virtual joystick')&&panel.includes('Two-finger pinch'),'touch controls are documented');
console.log('Universal controls passed: touch pointer lifecycle, persisted input preferences, Gamepad API mappings, UI navigation, device guides, and proximity-gated Xbox return instructions.');
