'use strict';
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const WebSocket = require('ws');
const PORT = Number(process.env.PORT || 3210);
const BASE = 'http://127.0.0.1:' + PORT;
const PASSWORD = 'Integration-Test-Password-42';
const suffix = Date.now().toString(36) + require('node:crypto').randomBytes(3).toString('hex');
const ownerName = 'testowner' + suffix;
const guestName = 'testguest' + suffix;
let child;
let serverOutput = '';
const sockets = [];
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
async function request(path, method = 'GET', body, token) {
  const response = await fetch(BASE + path, {
    method,
    headers: {...(body ? {'Content-Type':'application/json'} : {}),...(token ? {Authorization:'Bearer '+token} : {})},
    ...(body ? {body:JSON.stringify(body)} : {})
  });
  let data = {};
  try { data = await response.json(); } catch (_) {}
  return {status:response.status,data};
}
async function waitForServer() {
  const deadline=Date.now()+25000; let lastError=null;
  while(Date.now()<deadline) {
    if(child.exitCode!==null) throw new Error('Server exited before health check. '+serverOutput);
    try { const response=await fetch(BASE+'/health'); if(response.ok)return; } catch(error){lastError=error}
    await sleep(250);
  }
  throw new Error('Server did not become healthy: '+(lastError&&lastError.message)+'\n'+serverOutput);
}
async function connectSocket(token) {
  const ws=new WebSocket('ws://127.0.0.1:'+PORT+'/ws?token='+encodeURIComponent(token));
  ws.events=[];
  ws.on('message',raw=>{try{ws.events.push(JSON.parse(raw.toString()))}catch(_){}});
  sockets.push(ws);
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('WebSocket connection timed out')),8000);
    ws.once('open',()=>{clearTimeout(timer);resolve()});
    ws.once('error',error=>{clearTimeout(timer);reject(error)});
  });
  return ws;
}
async function waitForMessage(ws,predicate,description,timeout=8000) {
  const deadline=Date.now()+timeout;
  while(Date.now()<deadline) {
    const index=ws.events.findIndex(predicate);
    if(index>=0)return ws.events.splice(index,1)[0];
    if(ws.readyState===WebSocket.CLOSED)throw new Error('Socket closed while waiting for '+description);
    await sleep(25);
  }
  throw new Error('Timed out waiting for '+description+'. Events: '+JSON.stringify(ws.events));
}
async function closeSocket(ws) {
  if(!ws||ws.readyState===WebSocket.CLOSED)return;
  await new Promise(resolve=>{
    const timer=setTimeout(()=>{try{ws.terminate()}catch(_){}resolve()},3000);
    ws.once('close',()=>{clearTimeout(timer);resolve()});
    try{ws.close()}catch(_){clearTimeout(timer);resolve()}
  });
}
async function stopServer() {
  for(const ws of sockets)await closeSocket(ws);
  if(!child||child.exitCode!==null)return;
  await new Promise(resolve=>{
    const timer=setTimeout(()=>{child.kill('SIGKILL');resolve()},5000);
    child.once('exit',()=>{clearTimeout(timer);resolve()});
    child.kill('SIGTERM');
  });
}
(async()=>{
 child=spawn(process.execPath,['server.js'],{cwd:process.cwd(),env:{...process.env,PORT:String(PORT),NODE_ENV:'test'},stdio:['ignore','pipe','pipe']});
 child.stdout.on('data',chunk=>{serverOutput+=chunk.toString()});
 child.stderr.on('data',chunk=>{serverOutput+=chunk.toString()});
 try {
  await waitForServer();
  const owner=await request('/api/register','POST',{username:ownerName,password:PASSWORD});
  assert.equal(owner.status,201,'first account registers');
  assert.equal(owner.data.user.username,ownerName);
  const guest=await request('/api/register','POST',{username:guestName,password:PASSWORD});
  assert.equal(guest.status,201,'second account registers');
  const duplicate=await request('/api/register','POST',{username:ownerName.toUpperCase(),password:PASSWORD});
  assert.equal(duplicate.status,409,'username uniqueness is case-insensitive');
  const login=await request('/api/login','POST',{username:ownerName.toUpperCase(),password:PASSWORD});
  assert.equal(login.status,200,'login accepts case-insensitive username');
  assert.equal(login.data.user.username,ownerName);
  const unauthorized=await request('/api/saves');
  assert.equal(unauthorized.status,401,'cloud saves require authentication');
  const saveData={savedAt:Date.now(),seed:42,S:{inv:{iron:12},blds:[]}};
  const saved=await request('/api/saves','PUT',{slot:'autosave',data:saveData,expectedVersion:0},owner.data.token);
  assert.equal(saved.status,200,'first versioned cloud save succeeds');
  assert.equal(saved.data.version,1);
  const saves=await request('/api/saves','GET',undefined,owner.data.token);
  assert.equal(saves.status,200);
  assert.equal(saves.data.saves.autosave.data.S.inv.iron,12);
  const stale=await request('/api/saves','PUT',{slot:'autosave',data:{...saveData,savedAt:Date.now()+1},expectedVersion:0},owner.data.token);
  assert.equal(stale.status,409,'stale save version is rejected');
  const friendRequest=await request('/api/friends/request','POST',{username:guestName},owner.data.token);
  assert.equal(friendRequest.status,200,'friend request is created');
  const incoming=await request('/api/friends','GET',undefined,guest.data.token);
  assert.equal(incoming.status,200);
  assert.equal(incoming.data.incoming[0].from,ownerName);
  const accepted=await request('/api/friends/accept','POST',{username:ownerName},guest.data.token);
  assert.equal(accepted.status,200,'incoming friend request is accepted');
  const friends=await request('/api/friends','GET',undefined,owner.data.token);
  assert.ok(friends.data.friends.some(friend=>friend.username===guestName),'accepted friend appears in friend list');
  const createdParty=await request('/api/party/create','POST',{},owner.data.token);
  assert.equal(createdParty.status,200,'party is created');
  const code=createdParty.data.party.code;
  assert.match(code,/^[A-F0-9]{6}$/);
  const joined=await request('/api/party/join','POST',{code},guest.data.token);
  assert.equal(joined.status,200,'second account joins party');
  assert.equal(joined.data.party.members.length,2);
  const memberView=await request('/api/party/'+code,'GET',undefined,guest.data.token);
  assert.equal(memberView.status,200,'party member can read party details');
  assert.equal(memberView.data.party.members.every(member=>member.online===false),true,'party members are initially offline');
  const ownerWs=await connectSocket(owner.data.token);
  ownerWs.send(JSON.stringify({type:'party-watch',code}));
  const guestWs=await connectSocket(guest.data.token);
  guestWs.send(JSON.stringify({type:'party-watch',code}));
  const online=await waitForMessage(ownerWs,message=>message.type==='party-presence'&&message.party.code===code&&message.party.members.length===2&&message.party.members.every(member=>member.online===true),'both party members online');
  assert.equal(online.party.members.length,2);
  ownerWs.send(JSON.stringify({type:'signal',code,to:guestName.toLowerCase(),signal:{kind:'integration-probe',nonce:'signal-123'}}));
  const signal=await waitForMessage(guestWs,message=>message.type==='signal'&&message.signal?.nonce==='signal-123','authenticated party signaling delivery');
  assert.equal(signal.from.toLowerCase(),ownerName.toLowerCase());
  await closeSocket(guestWs);
  const guestOffline=await waitForMessage(ownerWs,message=>message.type==='party-presence'&&message.party.code===code&&message.party.members.some(member=>member.username===guestName&&member.online===false),'guest offline presence');
  assert.ok(guestOffline.party.members.some(member=>member.username===guestName&&member.online===false));
  const guestWs2=await connectSocket(guest.data.token);
  guestWs2.send(JSON.stringify({type:'party-watch',code}));
  await waitForMessage(ownerWs,message=>message.type==='party-presence'&&message.party.code===code&&message.party.members.every(member=>member.online===true),'guest reconnect online presence');
  await closeSocket(ownerWs);
  const ownerOffline=await waitForMessage(guestWs2,message=>message.type==='party-presence'&&message.party.code===code&&message.party.members.some(member=>member.username===ownerName&&member.online===false),'owner offline presence');
  assert.ok(ownerOffline.party.members.some(member=>member.username===ownerName&&member.online===false));
  const guestWs3=await connectSocket(guest.data.token);
  guestWs3.send(JSON.stringify({type:'party-watch',code}));
  await waitForMessage(guestWs3,message=>message.type==='party-presence'&&message.party.code===code&&message.party.members.some(member=>member.username===guestName&&member.online===true)&&message.party.members.some(member=>member.username===ownerName&&member.online===false),'second guest tab online presence');
  const election={type:'party-host-election',code,session:'integration-party-session',host:ownerName};
  guestWs2.send(JSON.stringify(election));
  guestWs3.send(JSON.stringify(election));
  const [claimOne,claimTwo]=await Promise.all([
    waitForMessage(guestWs2,message=>message.type==='party-host-election'&&message.session===election.session,'first tab host election result'),
    waitForMessage(guestWs3,message=>message.type==='party-host-election'&&message.session===election.session,'second tab host election result')
  ]);
  assert.equal(claimOne.target,guestName,'offline original host elects the online successor');
  assert.equal(claimTwo.target,guestName,'all tabs receive the same deterministic successor');
  assert.equal([claimOne.granted,claimTwo.granted].filter(Boolean).length,1,'only one tab receives the database-backed host claim');
  await closeSocket(guestWs3);
  await closeSocket(guestWs2);
  const leave=await request('/api/party/leave','POST',{code},guest.data.token);
  assert.equal(leave.status,200,'party member can leave');
  const denied=await request('/api/party/'+code,'GET',undefined,guest.data.token);
  assert.equal(denied.status,403,'former party member cannot read party details');
  const logout=await request('/api/logout','POST',{},owner.data.token);
  assert.equal(logout.status,200,'logout revokes the session');
  const revoked=await request('/api/saves','GET',undefined,owner.data.token);
  assert.equal(revoked.status,401,'revoked session cannot access cloud saves');
  console.log('Stage 64 PostgreSQL integration tests passed: case-insensitive accounts, login/logout, versioned cloud saves, friends, party membership, live presence, WebSocket signaling, single-winner concurrent host election, and access control.');
 } finally { await stopServer(); }
})().catch(error=>{console.error(error);console.error(serverOutput);process.exitCode=1});
