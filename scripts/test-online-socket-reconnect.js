'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('index.html', 'utf8');
const start = source.indexOf('function authSocketConnect(){');
const end = source.indexOf('\nasync function friendsPage', start);
assert.ok(start >= 0 && end > start, 'online socket reconnect function is present');
const implementation = source.slice(start, end);
const sockets = [], timers = [];
let nextTimer = 1, watched = 0;
class MockWebSocket {
 constructor(url){this.url=url;this.readyState=0;sockets.push(this)}
 close(){this.readyState=3;if(this.onclose)this.onclose()}
 open(){this.readyState=1;if(this.onopen)this.onopen()}
 drop(){this.readyState=3;if(this.onclose)this.onclose()}
}
const ONLINE={token:'valid-session-token',user:{username:'Tester'},ws:null,wsRetry:0,wsRetryTimer:null,party:{code:'ABC123'},ready:true};
const context={
 ONLINE,window:{WebSocket:MockWebSocket},location:{protocol:'https:',host:'example.test'},
 WebSocket:MockWebSocket,encodeURIComponent,Math,console,
 setTimeout(fn,delay){const id=nextTimer++;timers.push({id,fn,delay,cleared:false});return id},
 clearTimeout(id){const t=timers.find(x=>x.id===id);if(t)t.cleared=true},
 partyWatch(){if(ONLINE.ws&&ONLINE.ws.readyState===1&&ONLINE.party)watched++},
 say(){},pan:{style:{display:'none'}},mpPanel(){},mpHandlePartySignal(){return Promise.resolve()}
};
vm.runInNewContext(implementation,context);
context.authSocketConnect();
assert.equal(sockets.length,1,'initial connection is created');
context.authSocketConnect();
assert.equal(sockets.length,1,'duplicate calls do not create parallel sockets');
sockets[0].open();
assert.equal(watched,1,'party membership is re-watched after connection opens');
sockets[0].drop();
assert.equal(ONLINE.ws,null,'closed socket is cleared');
assert.equal(timers.filter(t=>!t.cleared).at(-1).delay,1000,'first retry waits one second');
timers.find(t=>!t.cleared).fn();
assert.equal(sockets.length,2,'retry creates a fresh socket');
sockets[1].drop();
assert.equal(timers.filter(t=>!t.cleared).at(-1).delay,2000,'second retry uses exponential backoff');
timers.filter(t=>!t.cleared).at(-1).fn();
assert.equal(sockets.length,3,'second retry creates a fresh socket');
sockets[2].open();
assert.equal(ONLINE.wsRetry,0,'successful reconnect resets retry backoff');
assert.equal(watched,2,'successful reconnect restores party watch');
sockets[2].drop();
ONLINE.token='';
const pending=timers.filter(t=>!t.cleared).at(-1);
assert.ok(pending,'retry timer exists before logout');
pending.fn();
assert.equal(sockets.length,3,'a retry after logout cannot create a new socket');
console.log('Stage 60 online signaling reconnect tests passed: duplicate prevention, party re-watch, exponential retry, backoff reset, and logout cancellation.');
