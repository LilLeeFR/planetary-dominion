'use strict';
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const PORT=Number(process.env.PORT||3211);
const BASE='http://127.0.0.1:'+PORT;
let server,output='',browser;
function sleep(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function waitForServer(){
 const deadline=Date.now()+25000;
 while(Date.now()<deadline){
  if(server.exitCode!==null)throw new Error('Game server exited: '+output);
  try{const r=await fetch(BASE+'/health');if(r.ok)return}catch(_){}
  await sleep(250);
 }
 throw new Error('Game server health check timed out: '+output);
}
async function stopServer(){
 if(!server||server.exitCode!==null)return;
 await new Promise(resolve=>{
  const timer=setTimeout(()=>{server.kill('SIGKILL');resolve()},5000);
  server.once('exit',()=>{clearTimeout(timer);resolve()});
  server.kill('SIGTERM');
 });
}
(async()=>{
 server=spawn(process.execPath,['server.js'],{cwd:process.cwd(),env:{...process.env,PORT:String(PORT),NODE_ENV:'test'},stdio:['ignore','pipe','pipe']});
 server.stdout.on('data',c=>output+=c.toString());
 server.stderr.on('data',c=>output+=c.toString());
 try{
  await waitForServer();
  browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const errors=[];
  const page=await browser.newPage({viewport:{width:1365,height:900}});
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.THREE&&document.querySelector('#authUser'),null,{timeout:20000});
  assert.equal(await page.locator('#authPass').getAttribute('type'),'password','login password is hidden initially');
  await page.locator('#authPass').fill('browser-test-password');
  await page.getByRole('button',{name:'Show password'}).click();
  assert.equal(await page.locator('#authPass').getAttribute('type'),'text','password reveal control works');
  await page.getByRole('button',{name:/New here/}).click();
  await page.locator('#authPassConfirm').waitFor({state:'visible'});
  await page.getByRole('button',{name:'Hide password'}).click();
  assert.equal(await page.locator('#authPass').getAttribute('type'),'password','password hide control works');
  assert.equal(await page.locator('#authPassConfirm').getAttribute('type'),'password','confirmation visibility follows password visibility');
  await page.getByRole('button',{name:/I already have an account/}).click();
  await page.getByRole('button',{name:'Play Offline · Use Local Saves'}).click();
  const menuWiring=await page.evaluate(()=>[...document.querySelectorAll('#menu button')].filter(b=>!b.disabled&&typeof b.onclick!=='function'&&!b.getAttribute('onclick')).map(b=>b.textContent.trim()));
  assert.deepEqual(menuWiring,[],'every enabled main-menu button has a click action');
  await page.locator('#menu button').filter({hasText:'New Game'}).click();
  await page.getByLabel('World seed').waitFor();
  await page.locator('#menu button').filter({hasText:'Start Standard Game'}).waitFor();
  await page.locator('#menu button').filter({hasText:'Back'}).click();
  await page.locator('#menu button').filter({hasText:'Load / Save Games'}).click();
  await page.getByText('Save Slot 1').waitFor();
  await page.locator('#menu button').filter({hasText:'Back'}).click();
  await page.locator('#menu button').filter({hasText:'Settings'}).click();
  const orbitBefore=await page.locator('#menu button').filter({hasText:'Orbit lines'}).textContent();
  await page.locator('#menu button').filter({hasText:'Orbit lines'}).click();
  const orbitAfter=await page.locator('#menu button').filter({hasText:'Orbit lines'}).textContent();
  assert.notEqual(orbitAfter,orbitBefore,'settings toggle changes its displayed state');
  await page.locator('#menu button').filter({hasText:'Back'}).click();
  await page.locator('#menu button').filter({hasText:'Credits'}).click();
  await page.getByText(/Procedural rendering uses Three.js/).waitFor();
  await page.locator('#menu button').filter({hasText:'Back'}).click();
  await page.locator('#menu button').filter({hasText:'Multiplayer'}).click();
  await page.getByText('Stage 9 — Multiplayer').waitFor();
  await page.locator('#pan button').filter({hasText:'Close'}).click();
  await page.evaluate(()=>{menuOpen=true;menu.style.display='flex';menuPage('main')});
  await page.locator('#menu button').filter({hasText:'Tutorial · Play Guided Round'}).click();
  await page.getByRole('button',{name:'Start Guided Tutorial Round'}).click();
  await page.waitForFunction(()=>document.querySelectorAll('#bar button').length>0,null,{timeout:30000});
  assert.equal(await page.evaluate(()=>TUTORIAL_LESSONS.length),19,'guided tutorial exposes all nineteen lessons');
  await page.locator('#bar button').filter({hasText:'Tutorial Guide'}).click();
  await page.getByText('Guided Tutorial · 1 / 19').waitFor();
  assert.equal(await page.locator('#pan button').filter({hasText:'Objective complete · Next lesson'}).isDisabled(),true,'tutorial cannot mark a lesson complete before its action is detected');
  await page.locator('#pan button').filter({hasText:'Skip this lesson'}).click();
  await page.getByText('Guided Tutorial · 2 / 19').waitFor();
  await page.locator('#bar button').filter({hasText:'Tutorial Guide'}).click();
  assert.equal(await page.locator('#pan button').filter({hasText:'Objective complete · Next lesson'}).isDisabled(),true,'colony lesson requires opening the colony panel');
  await page.locator('#pan button').filter({hasText:'Skip this lesson'}).click();
  await page.getByText('Guided Tutorial · 3 / 19').waitFor();
  await page.locator('#pan button').filter({hasText:'Hide guide'}).click();
  assert.equal(await page.locator('#pan').evaluate(el=>getComputedStyle(el).display),'none','tutorial hide button closes the lesson panel');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForSelector('#authUser');
  await page.getByRole('button',{name:'Play Offline · Use Local Saves'}).click();
  await page.locator('#menu button').filter({hasText:'CONTROLS GUIDE · Touch / Xbox / Computer'}).click();
  await page.getByText('CONTROLS CENTER').waitFor();
  assert.equal(await page.locator('#menu').evaluate(el=>getComputedStyle(el).display),'none','controls center closes the main-menu overlay');
  await page.getByRole('button',{name:'XBOX CONTROLLER'}).click();
  await page.getByText('CONTROLLER LAYOUT').waitFor();
  await page.getByRole('button',{name:'COMPUTER'}).click();
  await page.getByText('MENUS & PIONEER').waitFor();
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForSelector('#authUser');
  await page.getByRole('button',{name:'Play Offline · Use Local Saves'}).click();
  await page.locator('#menu button').filter({hasText:'Solo Mode · Play Against AI'}).first().click();
  await page.waitForFunction(()=>document.querySelectorAll('#labels > div').length>0&&document.querySelectorAll('#bar button').length>0,null,{timeout:30000});
  const scene=await page.evaluate(()=>{
   const canvas=document.body.querySelector('canvas');
   return {canvasWidth:canvas?.width||0,canvasHeight:canvas?.height||0,webgl:!!(canvas&&(canvas.getContext('webgl2')||canvas.getContext('webgl'))),labels:document.querySelectorAll('#labels > div').length,topItems:document.querySelectorAll('#top > span').length,barButtons:document.querySelectorAll('#bar button').length,menuDisplay:getComputedStyle(document.getElementById('menu')).display};
  });
  assert.ok(scene.canvasWidth>0&&scene.canvasHeight>0,'3D renderer canvas has a real drawing surface');
  assert.equal(scene.webgl,true,'WebGL context is available in Chromium');
  assert.ok(scene.labels>0,'solar-system planet labels are rendered');
  assert.ok(scene.topItems>0,'game HUD is rendered');
  assert.ok(scene.barButtons>0,'game action bar is rendered');
  assert.equal(scene.menuDisplay,'none','starting a game closes the main menu');
  const buildings=await page.evaluate(()=>{
   const before=bgroups.length,types=Object.keys(B),rows=[];
   try{
    types.forEach((type,index)=>{
     const b={id:900000+index,t:type,x:0,y:world.planets[world.home].r,z:0,upgradeLevel:0};
     mk(b);
     const g=b.g;
     rows.push({type,parts:g.children.length,hasRotor:!!g.userData.rot,finite:g.children.every(child=>!child.position||[child.position.x,child.position.y,child.position.z].every(Number.isFinite))});
     plGrp.remove(g);
     g.traverse(node=>{if(node.geometry)node.geometry.dispose();if(node.material){if(Array.isArray(node.material))node.material.forEach(m=>m.dispose());else node.material.dispose()}});
    });
   }finally{bgroups.splice(before)}
   return {types:types.length,rows,uniqueSilhouettes:new Set(rows.map(x=>x.parts)).size,solar:rows.find(x=>x.type==='solar')?.parts||0,port:rows.find(x=>x.type==='port')?.parts||0,wind:rows.find(x=>x.type==='wind')?.hasRotor||false};
  });
  assert.ok(buildings.types>=20,'every catalogued planetary building is instantiated');
  assert.ok(buildings.uniqueSilhouettes>=8,'building catalog produces many distinct geometric silhouettes');
  assert.ok(buildings.solar>=8&&buildings.port>=8,'solar arrays and spaceports have detailed dedicated structures');
  assert.equal(buildings.wind,true,'wind turbines expose their animated rotor');
  assert.ok(buildings.rows.every(x=>x.finite),'all building transforms are finite');
  const shipFollow=await page.evaluate(()=>{
   S.startingSelection=false;
   ensureStage3();
   const destination=world.planets.find(p=>p.id!==S.ship.location);
   if(!destination)throw new Error('Pioneer follow test requires another planet');
   S.ship.transit={from:S.ship.location,to:destination.id,elapsed:0,duration:10,distance:100,fuel:1,startedAt:Date.now()};
   updateShipMarker();SC.follow=-1;SC.tt.set(0,0,0);
   window.togglePioneerCameraFollow();
   camSysUpdate(1);
   const firstDistance=SC.tt.distanceTo(SC.shipMesh.position),first=SC.shipMesh.position.clone();
   S.ship.transit.elapsed=8;updateShipMarker();camSysUpdate(1);
   const moved=SC.shipMesh.position.distanceTo(first),trackedDistance=SC.tt.distanceTo(SC.shipMesh.position);
   shipPanel();
   const hasButton=[...document.querySelectorAll('#pan button')].some(b=>b.textContent.includes('Stop following Pioneer'));
   window.togglePioneerCameraFollow();S.ship.transit=null;updateShipMarker();
   return {firstDistance,moved,trackedDistance,hasButton,followReset:SC.follow!==-2};
  });
  assert.ok(shipFollow.firstDistance<.1,'solar camera target follows the travelling Pioneer');
  assert.ok(shipFollow.moved>1,'Pioneer marker advances along its physical route');
  assert.ok(shipFollow.trackedDistance<.1,'camera continues tracking the moving ship');
  assert.equal(shipFollow.hasButton,true,'ship panel exposes a working stop-follow control');
  assert.equal(shipFollow.followReset,true,'camera follow can be disabled cleanly');
  const avatar=await page.evaluate(()=>{
   const home=world.planets[world.home];
   S.ship=S.ship||{};
   S.ship.location=home.id;
   S.ship.transit=null;
   curP=home;
   enterFirstPerson();
   FP.x=4;FP.z=6;FP.y=fpHeight(FP.x,FP.z,curP)+1.72;FP.yaw=.65;
   FP.vx=4;FP.vz=0;FP.run=true;FP.grounded=true;FP.clock=.3;
   fpUpdatePlayerAvatar(1/60);
   const result={active:FP.active,children:FP.avatar?.children.length||0,visible:!!FP.avatar?.visible,registered:fpGrp.children.includes(FP.avatar),x:FP.avatar?.position.x,y:FP.avatar?.position.y,z:FP.avatar?.position.z,heading:FP.avatar?.rotation.y,armSwing:FP.avatarRig?.leftArm.rotation.x||0,legSwing:FP.avatarRig?.leftLeg.rotation.x||0};
   FP.vehicle={type:'rover'};
   fpUpdatePlayerAvatar(1/60);
   result.hiddenInVehicle=!FP.avatar.visible;
   FP.vehicle=null;
   return result;
  });
  assert.equal(avatar.active,true,'first-person exploration starts for a docked homeworld');
  assert.ok(avatar.children>=12&&avatar.registered&&avatar.visible,'real Three.js player suit avatar is built into the planetary scene');
  assert.equal(avatar.x,4,'avatar follows the player position');
  assert.equal(avatar.z,6,'avatar follows the player position');
  assert.equal(avatar.heading,.65,'avatar follows the player heading');
  assert.notEqual(avatar.armSwing,0,'avatar arms animate during real first-person movement');
  assert.notEqual(avatar.legSwing,0,'avatar legs animate during real first-person movement');
  assert.equal(avatar.hiddenInVehicle,true,'avatar hides while driving');
  const wildlife=await page.evaluate(()=>{
   const original=FP.creatures,definitions=Object.values(FAUNA).flat().map(row=>fpSpeciesDef(row[0]));
   const models=definitions.map(sp=>({sp,...fpCreatureModel(sp)}));
   const temporary=models.map((entry,index)=>({id:'visual-smoke-'+entry.sp.id,species:entry.sp.id,role:entry.sp.role,x:2+index*.2,z:4,flightAltitude:.18,state:'roaming',alive:true,age:'adult',phase:index*.37,seed:index+1,speed:entry.sp.speed,hunger:20,energy:90,surfaceYaw:0,mesh:entry.g}));
   try{
    FP.creatures=temporary;FP.clock+=.1;fpWildlifeAnimate(1/60);
    return {count:models.length,allHaveRig:models.every(entry=>!!entry.g.userData.wildlifeRig),allHaveFace:models.every(entry=>!!entry.g.userData.wildlifeRig.headPivot&&entry.g.userData.wildlifeRig.eyes.length===2),allHaveLimbs:models.every(entry=>entry.g.userData.wildlifeRig.legs.length>=2),fliers:models.filter(entry=>entry.sp.role==='flying').every(entry=>entry.g.userData.wildlifeRig.wings.children.length===2),animated:temporary.every(entry=>Number.isFinite(entry.mesh.position.x)&&Number.isFinite(entry.mesh.quaternion.length()))};
   }finally{
    FP.creatures=original;
    for(const entry of models)entry.g.traverse(node=>{if(node.geometry)node.geometry.dispose();if(node.material){if(Array.isArray(node.material))node.material.forEach(material=>material.dispose());else node.material.dispose()}});
   }
  });
  assert.ok(wildlife.count>=30,'all biome wildlife species can be instantiated in real Three.js');
  assert.equal(wildlife.allHaveRig,true,'every creature receives a complete animation rig');
  assert.equal(wildlife.allHaveFace,true,'every creature has articulated head and paired eyes');
  assert.equal(wildlife.allHaveLimbs,true,'every creature has articulated limbs');
  assert.equal(wildlife.fliers,true,'every flying species receives paired articulated wings');
  assert.equal(wildlife.animated,true,'all species complete a real animation update without invalid transforms');
  const warfare=await page.evaluate(()=>{
   const pid=curP.id;
   S.gameMode='solo';MP.role=null;curP.owner='player';world.home=pid;S.activeColony=pid;
   ensureWarfare();
   if(!soloAIEnabled())throw new Error('warfare visual smoke test must run in Solo Play Against AI');
   S.warfare.defenses[pid]=2;
   S.warfare.stations[pid]=1;
   plRefreshWarfareStructures();
   const result={stationCount:warfareVisualGroup?.userData.stationCount||0,defenseCount:warfareVisualGroup?.userData.defenseCount||0,turretCount:warfareTurrets.length,orbitBefore:warfareOrbitGroup?.rotation.y||0,headBefore:warfareTurrets[0]?.rotation.y||0};
   updateWarfareVisuals(1);
   result.orbitAfter=warfareOrbitGroup?.rotation.y||0;
   result.headAfter=warfareTurrets[0]?.rotation.y||0;
   updateWarfareVisuals(0);
   result.orbitPaused=warfareOrbitGroup?.rotation.y||0;
   result.headPaused=warfareTurrets[0]?.rotation.y||0;
   return result;
  });
  assert.equal(warfare.stationCount,1,'a commissioned orbital station creates a visible 3D station');
  assert.equal(warfare.defenseCount,2,'planetary defense levels create visible surface turrets');
  assert.equal(warfare.turretCount,2,'one physical turret is created for each visible defense level');
  assert.ok(warfare.orbitAfter>warfare.orbitBefore,'orbital station visibly orbits the planet');
  assert.ok(warfare.headAfter>warfare.headBefore,'planetary defense turret head animates');
  assert.equal(warfare.orbitPaused,warfare.orbitAfter,'orbital animation pauses with zero simulation delta');
  assert.equal(warfare.headPaused,warfare.headAfter,'turret tracking pauses with zero simulation delta');
  const tactical=await page.evaluate(()=>{
   if(!soloAIEnabled())throw new Error('tactical battle viewer must remain in Solo Play Against AI');
   if(!S.factions?.length)initializeFactions(true);
   const enemy=S.factions[0];
   S.playerFleet={scout:2,frigate:1,destroyer:1,cruiser:0,carrier:0,formation:'wedge',strategy:'aggressive'};
   enemy.fleet={scout:1,frigate:1,destroyer:1,cruiser:0,carrier:0,formation:'line',strategy:'balanced'};
   const battle=startWarBattle({id:'player',name:'Player',fleet:S.playerFleet},enemy,enemy.home,'space');
   if(!battle)throw new Error('test fleet battle could not be created');
   if(!window.viewWarBattle(battle.id))throw new Error('tactical battle viewer refused a valid Solo AI battle');
   const result={active:!!warBattleView,ships:warBattleView?.ships.length||0,projectiles:warBattleView?.projectiles.length||0,sceneChildren:warBattleView?.scene.children.length||0};
   updateWarBattleView(.016);
   window.closeWarBattleView();
   result.closed=warBattleView===null;
   return result;
  });
  assert.equal(tactical.active,true,'the 3D tactical battle view opens for a Solo AI battle');
  assert.ok(tactical.ships>=4,'both fleets are represented by visible 3D ship models');
  assert.equal(tactical.projectiles,8,'visible energy projectiles are created for both fleets');
  assert.ok(tactical.sceneChildren>tactical.ships,'the tactical scene includes the planet, stars, lighting and effects');
  assert.equal(tactical.closed,true,'closing tactical view disposes the scene and restores the normal game interface');
  const touch=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  touch.on('pageerror',error=>errors.push(error.message));
  await touch.goto(BASE,{waitUntil:'domcontentloaded'});
  await touch.waitForSelector('#authUser');
  const touchLayout=await touch.evaluate(()=>{
   const box=document.querySelector('#menu .box'),r=box.getBoundingClientRect();
   return {touchPoints:navigator.maxTouchPoints,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,left:r.left,right:r.right};
  });
  assert.ok(touchLayout.touchPoints>0,'touch-emulated browser exposes touch input');
  assert.ok(touchLayout.scrollWidth<=touchLayout.width+1,'touch layout has no horizontal page overflow');
  assert.ok(touchLayout.left>=0&&touchLayout.right<=touchLayout.width+1,'authentication panel fits the touch viewport');
  await touch.getByRole('button',{name:'Play Offline · Use Local Saves'}).click();
  assert.ok(await touch.locator('#menu button').count()>5,'touch main menu renders its actions');
  assert.equal(errors.length,0,'browser pages have no uncaught JavaScript exceptions: '+errors.join(' | '));
  console.log('Browser smoke tests passed: authentication visibility, controls center, solar-system WebGL/HUD, Pioneer camera follow, first-person avatar, warfare visuals, tactical replay, and touch-emulated layout. This is headless Chromium emulation, not physical iPad Safari or Xbox hardware testing.');
 }finally{
  if(browser)await browser.close();
  await stopServer();
 }
})().catch(error=>{console.error(error);console.error(output);process.exitCode=1});
