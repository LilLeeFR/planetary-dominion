'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const server = fs.readFileSync('server.js', 'utf8');
const match = server.match(/function heartbeatSweep\(\)\s*\{[\s\S]*?\n\}/);
assert.ok(match, 'server defines a WebSocket heartbeat sweep');

const responsive = {
  isAlive: true, pingCount: 0, terminated: false,
  ping() { this.pingCount++; },
  terminate() { this.terminated = true; }
};
const silent = {
  isAlive: false, pingCount: 0, terminated: false,
  ping() { this.pingCount++; },
  terminate() { this.terminated = true; }
};
const broken = {
  isAlive: true, pingCount: 0, terminated: false,
  ping() { this.pingCount++; throw new Error('socket is no longer writable'); },
  terminate() { this.terminated = true; }
};

const context = { wss: { clients: new Set([responsive, silent, broken]) } };
vm.runInNewContext(match[0], context);
context.heartbeatSweep();

assert.equal(responsive.pingCount, 1, 'responsive socket receives a ping');
assert.equal(responsive.isAlive, false, 'socket must answer before the next heartbeat sweep');
assert.equal(responsive.terminated, false, 'responsive socket remains connected');
assert.equal(silent.terminated, true, 'socket missing its previous pong is terminated');
assert.equal(silent.pingCount, 0, 'dead socket is not pinged again');
assert.equal(broken.terminated, true, 'a socket that throws during ping is terminated');

assert.match(server, /ws\.isAlive = true;\s*ws\.on\('pong',\s*\(\)\s*=>\s*\{\s*ws\.isAlive = true;\s*\}\);/,
  'connection registers pong acknowledgement and restores liveness');
assert.match(server, /setInterval\(heartbeatSweep,\s*30_000\)/,
  'server periodically checks WebSocket liveness');
assert.match(server, /heartbeatTimer\.unref\(\)/,
  'heartbeat timer does not keep a shutting-down process alive');
assert.match(server, /server\.on\('close',\s*\(\)\s*=>\s*clearInterval\(heartbeatTimer\)\)/,
  'heartbeat timer is cleared when the HTTP server closes');

console.log('WebSocket heartbeat tests passed: pong acknowledgement, stale socket termination, ping failure cleanup, and timer lifecycle.');
