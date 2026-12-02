const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
function assert(ok,message){if(!ok)throw new Error(message)}
function extractFunction(source,name){
 const start=source.indexOf("function "+name+"(");
 if(start<0)throw new Error("Missing function "+name);
 const open=source.indexOf("{",start);let depth=0,quote=null,escaped=false,line=false,block=false;
 for(let i=open;i<source.length;i++){const ch=source[i],next=source[i+1];
  if(line){if(ch==="\n")line=false;continue}
  if(block){if(ch==="*"&&next==="/"){block=false;i++}continue}
  if(quote){if(escaped)escaped=false;else if(ch==="\\")escaped=true;else if(ch===quote)quote=null;continue}
  if(ch==="/"&&next==="/"){line=true;i++;continue}
  if(ch==="/"&&next==="*"){block=true;i++;continue}
  if(ch==="\""||ch==="'"||ch==="`"){quote=ch;continue}
  if(ch==="{")depth++;
  if(ch==="}"&&--depth===0)return source.slice(start,i+1);
 }
 throw new Error("Unclosed function "+name);
}
const nearestFn=extractFunction(html,"fpNearestReturnPoint");
const stopFn=extractFunction(html,"fpReturnHoldStop");
const startFn=extractFunction(html,"fpReturnHoldStart");
const updateFn=extractFunction(html,"fpReturnHoldUpdate");
const exitFn=extractFunction(html,"exitFirstPerson");
const interactFn=extractFunction(html,"fpInteract");
function makeContext(objects){
 const ctx={FP:{active:true,vehicle:null,objects,explore:{discoveredWaystones:["stone-known"]}},curP:{id:0},
  fpSurfaceDistance:(x,z)=>Math.hypot(x,z),say(){},fpSavePosition(){this.saved=true},
  document:{getElementById(){return {style:{},textContent:""}}},fpInteract(){this.interacted=true},
  FP_RETURN_HOLD_SECONDS:1.5,fpReturnHold:{active:false,elapsed:0,source:null,targetId:null},
  B:{},fpFullMap:{classList:{remove(){}}},FP_WEATHER:{},FPW:{},fpGrp:{},plScene:{},camPl:{},fpControls:{},fpMapWrap:{},fpScanner:{},plGrp:{},atmGrp:{},plScene:{},planetSun:{},planetAmbient:{},pd:0,pdg:0,view:"fp",ui(){},hud(){},save(){},say(){},FPW:{},FP_WEATHER:{},FP:{active:true,vehicle:null,objects,explore:{discoveredWaystones:["stone-known"]}},fpReturnHold:{active:false,elapsed:0,source:null,targetId:null}};
 vm.createContext(ctx);
 vm.runInContext([nearestFn,stopFn,startFn,updateFn,exitFn].join("\n"),ctx);
 return ctx;
}
const objects=[
 {id:"ship-1",type:"ship",x:0,z:0,data:{name:"Landed Pioneer"}},
 {id:"stone-hidden",type:"waystone",x:.5,z:0,data:{name:"Hidden"}},
 {id:"stone-known",type:"waystone",x:1,z:0,data:{name:"Known"}},
 {id:"enemy-building",type:"building",x:1,z:0,returnPoint:true,data:{owner:"enemy",t:"mine"}},
 {id:"owned-building",type:"building",x:2,z:0,returnPoint:true,data:{owner:"player",t:"mine"}}
];
const ctx=makeContext(objects);
ctx.exitFirstPerson=(id,complete)=>{ctx.returned={id,complete}};
assert(vm.runInContext("fpNearestReturnPoint().object.id",ctx)==="ship-1","Nearest valid return point should be the landed Pioneer.");
ctx.FP.objects=objects.slice(1);
assert(vm.runInContext("fpNearestReturnPoint().object.id",ctx)==="stone-known","Only discovered waystones and eligible owned buildings may be return points.");
ctx.FP.objects=[objects[1],objects[3]];
assert(vm.runInContext("fpNearestReturnPoint()",ctx)===null,"Hidden waystones and enemy-owned facilities must not be return points.");
ctx.FP.objects=[objects[0]];
vm.runInContext("fpReturnHoldStart('keyboard')",ctx);
assert(ctx.fpReturnHold.active&&ctx.fpReturnHold.targetId==="ship-1","Starting a hold beside the Pioneer should lock the hold to that specific location.");
vm.runInContext("fpReturnHoldUpdate(.75)",ctx);
assert(ctx.fpReturnHold.elapsed===.75,"A half-duration hold must not complete.");
vm.runInContext("fpReturnHoldUpdate(.74)",ctx);
assert(!ctx.returned,"A hold shorter than 1.5 seconds must not trigger return.");
vm.runInContext("fpReturnHoldUpdate(.02)",ctx);
assert(ctx.returned?.id==="ship-1"&&ctx.returned.complete===true,"Only a full 1.5-second hold may authorize the exact selected return point.");

const unauthorized=makeContext([objects[0]]);
vm.runInContext("exitFirstPerson('ship-1',false)",unauthorized);
assert(unauthorized.FP.active,"Calling the exit function without completed hold authorization must not leave exploration.");
assert(!unauthorized.saved,"An unauthorized exit attempt must not save-and-transition as if successful.");

const lost=makeContext([objects[0]]);
vm.runInContext("fpReturnHoldStart('touch')",lost);
lost.FP.objects=[];
vm.runInContext("fpReturnHoldUpdate(.5)",lost);
assert(!lost.fpReturnHold.active,"Moving away from the chosen point must cancel the hold.");

const released=makeContext([objects[0]]);
vm.runInContext("fpReturnHoldStart('touch')",released);
vm.runInContext("fpReturnHoldStop('touch')",released);
assert(!released.fpReturnHold.active&&released.fpReturnHold.elapsed===0,"Releasing touch before completion must cancel and reset the hold.");

const changed=makeContext([objects[0]]);
vm.runInContext("fpReturnHoldStart('controller')",changed);
changed.FP.objects=[objects[2]];
vm.runInContext("fpReturnHoldUpdate(.5)",changed);
assert(!changed.fpReturnHold.active,"Switching to a different return point must cancel the hold.");

assert(!interactFn.includes("exitFirstPerson("),"A single interaction tap must never instantly return from the Pioneer, waystone, or facility.");
assert(html.includes('if(view==="fp"&&k==="e"){if(!keys.e){keys.e=1;fpReturnHoldStart("keyboard")}return}'),"Keyboard E must start a hold rather than instantly interact-and-exit.");
assert(html.includes('if(k==="e")fpReturnHoldStop("keyboard")'),"Keyboard release must cancel the hold.");
assert(html.includes('fpInteractButton.addEventListener("pointerdown"')&&html.includes('fpInteractButton.addEventListener("pointerup"'),"Touch INTERACT must use press-and-release hold input.");
assert(html.includes('fpReturnButton.addEventListener("pointerdown"')&&html.includes('fpReturnButton.addEventListener("pointerup"'),"Touch RETURN must use press-and-release hold input.");
assert(html.includes('gpButtons(gp,2)&&!GP.prev[2]')&&html.includes('fpReturnHoldStop("controller")'),"Controller X must use a held button with release cancellation.");
assert(html.includes('Controller B cannot leave exploration'),"Controller B must not bypass the physical return requirement.");
assert(html.includes('Escape cannot end planetary exploration')&&html.includes('Tab cannot leave planetary exploration'),"Escape and Tab must not remotely leave exploration.");
assert(html.includes('if(FP?.active){say("The command menu is unavailable during planetary exploration.') ,"The command menu must be blocked while exploring.");
assert(html.includes('fpReturnHoldUpdate(dt);'),"The hold timer must be advanced by the actual exploration update loop.");
assert(html.includes('fpSavePosition();say("Returning from "') ,"Successful return must save exploration progress before transitioning.");
assert(html.split("exitFirstPerson(").length-1===2,"Only the guarded hold completion may call exitFirstPerson.");
console.log("Stage 42 exit-restriction tests passed: return-point eligibility, hidden waystone/enemy filtering, location-locked hold, 1.5-second duration, release/away cancellation, unauthorized-exit rejection, keyboard/touch/controller hold wiring, remote-exit guards, and save-before-return.");
