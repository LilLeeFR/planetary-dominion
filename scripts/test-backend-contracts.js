'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const server = fs.readFileSync('server.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const workflow = fs.readFileSync('.github/workflows/validate-game.yml', 'utf8');

function routeBlock(marker) {
  const start = server.indexOf(marker);
  assert.notEqual(start, -1, 'route exists: ' + marker);
  const next = server.indexOf('\napp.', start + marker.length);
  return server.slice(start, next < 0 ? server.length : next);
}

// Connection acquisition must be inside the route's try/catch/finally. A failed
// pool.connect() must not escape as an unhandled rejected Express 4 handler.
const connectionRoutes = [
  "app.put('/api/saves'",
  "app.post('/api/party/create'",
  "app.post('/api/party/join'",
  "app.post('/api/party/leave'"
];
for (const marker of connectionRoutes) {
  const block = routeBlock(marker);
  const tryAt = block.indexOf('try {');
  const connectAt = block.indexOf('await pool.connect()');
  assert.ok(tryAt >= 0 && connectAt > tryAt, marker + ': connection is acquired inside try');
  assert.match(block, /finally\s*\{\s*if\s*\(client\)\s*client\.release\(\);\s*\}/,
    marker + ': optional client is always released');
  assert.match(block, /catch\s*\(error\)/, marker + ': acquisition errors reach route catch');
}
assert.equal((server.match(/await pool\.connect\(\)/g) || []).length, 5,
  'four guarded route connections plus the serialized WebSocket election transaction are acquired');

// Account/session security and save integrity contracts.
assert.match(server, /bcrypt\.hash\(password, 12\)/, 'passwords use bcrypt work factor 12');
assert.match(server, /crypto\.createHash\('sha256'\)/, 'session tokens are stored as SHA-256 hashes');
assert.match(server, /s\.expires_at>NOW\(\)/, 'expired sessions cannot authenticate');
assert.match(server, /username_key TEXT NOT NULL UNIQUE/, 'usernames are case-insensitively unique');
assert.match(server, /MAX_SAVE_BYTES = 5 \* 1024 \* 1024/, 'save payload size is bounded');
assert.match(server, /pg_advisory_xact_lock/, 'first-time concurrent save writes are serialized');
assert.match(server, /expectedVersion !== currentVersion/, 'stale save versions are rejected');
assert.match(server, /status='accepted'/, 'friendship acceptance is explicit');
assert.match(server, /n >= 8/, 'party membership is capped at eight');
assert.match(server, /MAX_SIGNAL_BYTES = 50 \* 1024/, 'WebRTC signaling payloads are bounded');
assert.match(server, /if \(!member\.rowCount\) return;/, 'non-members cannot signal into a party');
assert.match(server, /allowed\.has\(originUrl\.host\)/, 'WebSocket origins are restricted');
assert.match(server, /CREATE TABLE IF NOT EXISTS party_host_claims/, 'host election claims persist in PostgreSQL');
assert.match(server, /message\\.type === 'party-host-election'/, 'host elections use an authenticated WebSocket message');
assert.match(server, /SELECT code FROM parties WHERE code=\\$1 FOR UPDATE/, 'concurrent host elections serialize on the party row');
assert.match(server, /ON CONFLICT\\(party_code,session_id\\) DO UPDATE/, 'each game session has one host claim');
assert.match(server, /INTERVAL '12 seconds'/, 'abandoned election claims expire for recovery retry');
assert.match(server, /ws\\.connectionId = crypto\\.randomUUID\\(\\)/, 'election claims distinguish simultaneous browser connections');
assert.match(html, /mpHandlePartyHostElection\\(message\\)/, 'client only promotes after processing server election result');

// Cross-system guards are deliberately verified alongside their dedicated
// behavioral suites, so the final workflow cannot silently omit a subsystem.
for (const token of [
  'function fpEnsureChunks', 'function fpEcoTick', 'function startWarBattle',
  'function aiCommissionFleet', 'function confirmDeploymentLocation',
  'function fpReturnHoldUpdate', 'function restoreDeploymentEquipment',
  'function weaponStatsFor', 'function fpVehiclePhysicsUpdate'
]) assert.ok(html.includes(token), 'integrated game subsystem exists: ' + token);

const requiredSuites = [
  'validate-game.js', 'test-vehicle-garage.js', 'test-deployment-map.js',
  'test-complete-deployment.js', 'test-exit-restrictions.js',
  'test-movement-controls.js', 'test-spherical-terrain.js',
  'test-wildlife-ecosystem.js', 'test-vehicle-physics.js',
  'test-points-of-interest.js', 'test-biological-research.js',
  'test-solar-system-travel.js', 'test-ai-civilizations.js',
  'test-backend-contracts.js'
];
for (const suite of requiredSuites) {
  assert.ok(workflow.includes(suite), 'CI workflow runs ' + suite);
}

console.log('Stage 51 integration contracts passed: guarded PostgreSQL acquisition/release, account and session security, versioned save concurrency, friends/party/signaling boundaries, integrated gameplay subsystem presence, and complete CI suite registration.');
