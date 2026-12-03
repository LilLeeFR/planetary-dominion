'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
const start=source.indexOf('async function mpHandlePartySignal(msg){');
const end=source.indexOf('\nasync function mpCopy',start);
assert.ok(start>=0&&end>start,'party signal handler exists');
const implementation=source.slice(start,end);
const sent=[],created=[];
const MP={role:'host',session:'session-abc',playerId:'host-id',name:'Host',hostName:'Host',players:[],peers:new Map(),connected:true,reconnectAttempts:0,reconnectTimer:null,reconnectPending:false};
const MP_PARTY_PCS=new Map();
const ONLINE={party:{code:'ABC123'},user:{username:'Host'}};
class FakePC{
 constructor(){this.signalingState='stable';this.localDescription=null;this.channel=null;created.push(this)}
 createDataChannel(){return this.channel={readyState:'connecting',send(){},close(){}}}
 async createOffer(){return {type:'offer',sdp:'fake-offer'}}
 async setLocalDescription(v){this.localDescription=v;this.signalingState='have-local-offer'}
 async setRemoteDescription(v){this.remote=v;this.signalingState='stable'}
 async createAnswer(){return {type:'answer',sdp:'fake-answer'}}
 close(){this.signalingState='closed'}
}
const context={MP,MP_PARTY_PCS,ONLINE,Math,console,menuOpen:false,pan:{style:{display:'none'}},say(){},mpConnectedCount(){return 0},mpNewPc(){return new FakePC()},mpSetupChannel(){},mpWaitIce:async()=>{},partySignal(to,signal){sent.push({to,signal})},RTCSessionDescription:class{constructor(v){Object.assign(this,v)}},mpPanel(){},closeMenu(){}};
(async()=>{
 vm.runInNewContext(implementation,context);
 await context.mpHandlePartySignal({code:'ABC123',from:'Guest',fromKey:'guest',signal:{kind:'reconnect-request',session:'session-abc',playerId:'player-1'}});
 assert.equal(created.length,1,'host creates a fresh peer connection');
 assert.equal(sent.length,1,'host sends a new WebRTC offer');
 assert.equal(sent[0].to,'guest','offer is addressed to requesting party member');
 assert.equal(sent[0].signal.kind,'offer','reconnect response is a normal WebRTC offer');
 assert.equal(sent[0].signal.reconnect,true,'offer is marked as a reconnect');
 assert.equal(MP_PARTY_PCS.has('guest'),true,'replacement peer is tracked for the guest');
 const hostCreatedCount=created.length;
 const guestMP={role:'disconnected',session:'session-abc',playerId:'player-1',name:'Guest',hostName:'Host',players:[],reconnectAttempts:2,reconnectTimer:null,reconnectPending:true,connected:false};
 const guestSent=[];
 const guestContext={MP:guestMP,MP_PARTY_PCS:new Map(),ONLINE:{party:{code:'ABC123'},user:{username:'Guest'}},Math,console,menuOpen:false,pan:{style:{display:'none'}},say(){},mpConnectedCount(){return 0},mpNewPc(){return new FakePC()},mpSetupChannel(){},mpWaitIce:async()=>{},partySignal(to,signal){guestSent.push({to,signal})},RTCSessionDescription:class{constructor(v){Object.assign(this,v)}},mpPanel(){},closeMenu(){}};
 vm.runInNewContext(implementation,guestContext);
 await guestContext.mpHandlePartySignal({code:'ABC123',from:'Host',fromKey:'host',signal:{kind:'offer',session:'session-abc',sdp:{type:'offer',sdp:'fake'}}});
 assert.equal(guestMP.role,'client','guest returns to client role');
 assert.equal(guestMP.playerId,'player-1','guest identity is preserved');
 assert.equal(guestMP.reconnectAttempts,2,'retry count is retained until channel opens');
 assert.equal(guestSent[0].signal.kind,'answer','guest returns a WebRTC answer');
 assert.equal(guestSent[0].to,'host','answer returns to original host');
 await context.mpHandlePartySignal({code:'ABC123',from:'Guest',fromKey:'guest',signal:{kind:'reconnect-request',session:'wrong-session'}});
 assert.equal(created.length,hostCreatedCount+1,'stale-session reconnect request is rejected');
 console.log('Stage 61 party WebRTC recovery tests passed: host offer response, guest identity/session preservation, and stale-session rejection.');
})().catch(error=>{console.error(error);process.exitCode=1});
