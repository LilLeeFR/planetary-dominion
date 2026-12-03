'use strict';

const express = require('express');
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const { WebSocketServer } = require('ws');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const PORT = Number(process.env.PORT || 3000);
const SESSION_DAYS = 30;
const MAX_SAVE_BYTES = 5 * 1024 * 1024;
const MAX_SIGNAL_BYTES = 50 * 1024;
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) throw new Error('DATABASE_URL is required in production');
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is required in production');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });

function heartbeatSweep() {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    try { ws.ping(); } catch (_) { ws.terminate(); }
  }
}
const heartbeatTimer = setInterval(heartbeatSweep, 30_000);
if (typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref();
server.on('close', () => clearInterval(heartbeatTimer));
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '8mb', strict: true }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(['/api/register', '/api/login'], rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));

const schema = `
CREATE TABLE IF NOT EXISTS users (
 id BIGSERIAL PRIMARY KEY, username TEXT NOT NULL, username_key TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash TEXT PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires_at TIMESTAMPTZ NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
CREATE TABLE IF NOT EXISTS saves (
 user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, slot TEXT NOT NULL,
 data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 version BIGINT NOT NULL DEFAULT 1, PRIMARY KEY(user_id, slot)
);
ALTER TABLE saves ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 1;
CREATE TABLE IF NOT EXISTS friendships (
 user_low BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 user_high BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 requested_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 status TEXT NOT NULL CHECK(status IN ('pending','accepted')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(user_low,user_high), CHECK(user_low < user_high)
);
CREATE TABLE IF NOT EXISTS parties (
 code TEXT PRIMARY KEY, owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS party_members (
 party_code TEXT NOT NULL REFERENCES parties(code) ON DELETE CASCADE,
 user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(party_code,user_id), UNIQUE(user_id)
);
CREATE INDEX IF NOT EXISTS party_members_user_idx ON party_members(user_id);
CREATE TABLE IF NOT EXISTS party_host_claims (
 party_code TEXT NOT NULL REFERENCES parties(code) ON DELETE CASCADE,
 session_id TEXT NOT NULL,
 candidate_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 claimant_connection_id TEXT NOT NULL,
 lease_until TIMESTAMPTZ NOT NULL,
 PRIMARY KEY(party_code,session_id)
);
`;

const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');
const randomToken = () => crypto.randomBytes(32).toString('base64url');
const cleanName = value => String(value || '').trim();
const validSlot = slot => ['autosave', 'legacy', 'slot1', 'slot2', 'slot3'].includes(slot);
const validPartyCode = code => /^[A-F0-9]{6}$/.test(code);
function fail(res, status, error, extra) { return res.status(status).json({ error, ...(extra || {}) }); }
function bearer(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}
async function getUserByToken(token) {
  if (!token || token.length > 256) return null;
  const q = await pool.query(
    'SELECT u.id,u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW()',
    [hashToken(token)]
  );
  return q.rows[0] || null;
}
async function auth(req, res, next) {
  try {
    const user = await getUserByToken(bearer(req));
    if (!user) return fail(res, 401, 'Please sign in again.');
    req.user = user;
    next();
  } catch (error) { next(error); }
}
function pair(a, b) {
  const x = BigInt(a), y = BigInt(b);
  return x < y ? [x.toString(), y.toString()] : [y.toString(), x.toString()];
}
async function partyDetails(code) {
  const p = await pool.query('SELECT code,owner_id FROM parties WHERE code=$1', [code]);
  if (!p.rowCount) return null;
  const m = await pool.query(
    'SELECT u.username,u.id FROM party_members pm JOIN users u ON u.id=pm.user_id WHERE pm.party_code=$1 ORDER BY pm.joined_at',
    [code]
  );
  return {
    code: p.rows[0].code,
    ownerId: String(p.rows[0].owner_id),
    members: m.rows.map(row => ({
      username: row.username,
      isHost: String(row.id) === String(p.rows[0].owner_id),
      online: (sockets.get(String(row.id)) || new Set()).size > 0
    }))
  };
}
const sockets = new Map();
function send(ws, payload) {
  if (ws && ws.readyState === 1) {
    try { ws.send(JSON.stringify(payload)); } catch (_) { /* closed during send */ }
  }
}
async function broadcastParty(code, payload) {
  const q = await pool.query('SELECT user_id FROM party_members WHERE party_code=$1', [code]);
  for (const row of q.rows) for (const ws of sockets.get(String(row.user_id)) || []) send(ws, payload);
}
async function pushPresence(code) {
  const party = await partyDetails(code);
  const payload = { type: 'party-presence', party: { code, members: party ? party.members : [] } };
  if (party) return broadcastParty(code, payload);
  // The party may have just been deleted, so its members are no longer queryable.
  for (const set of sockets.values()) for (const ws of set) if (ws.partyCode === code) send(ws, payload);
}

// Removes a user from any previous party, promotes a remaining member if the owner leaves,
// and deletes an empty party. Caller must provide a transaction client.
async function detachUserFromParties(client, userId) {
  const old = await client.query(
    'SELECT p.code,p.owner_id FROM parties p JOIN party_members pm ON pm.party_code=p.code WHERE pm.user_id=$1 FOR UPDATE OF p',
    [userId]
  );
  for (const party of old.rows) {
    await client.query('DELETE FROM party_members WHERE party_code=$1 AND user_id=$2', [party.code, userId]);
    const remaining = await client.query('SELECT user_id FROM party_members WHERE party_code=$1 ORDER BY joined_at LIMIT 1', [party.code]);
    if (!remaining.rowCount) await client.query('DELETE FROM parties WHERE code=$1', [party.code]);
    else if (String(party.owner_id) === String(userId)) {
      await client.query('UPDATE parties SET owner_id=$2 WHERE code=$1', [party.code, remaining.rows[0].user_id]);
    }
  }
  return old.rows.map(row => row.code);
}

app.get('/health', (req, res) => res.json({ ok: true, service: 'planetary-dominion' }));
app.get('/api/rtc-config', (req, res) => res.json({ iceServers: iceServers() }));
function iceServers() {
  const urls = String(process.env.TURN_URLS || '').split(',').map(value => value.trim()).filter(Boolean);
  const servers = [{ urls: 'stun:stun.l.google.com:19302' }];
  if (urls.length && process.env.TURN_USERNAME && process.env.TURN_CREDENTIAL) {
    servers.push({ urls, username: process.env.TURN_USERNAME, credential: process.env.TURN_CREDENTIAL });
  }
  return servers;
}

// Serve only the game entry point. Do not expose server.js, package files, environment files,
// source maps, or arbitrary files from the project directory through express.static.
app.get(['/', '/index.html'], (req, res, next) => {
  try {
    const file = path.join(__dirname, 'index.html');
    let html = fs.readFileSync(file, 'utf8');
    const payload = JSON.stringify(iceServers()).replace(/</g, '\\u003c');
    html = html.replace('</head>', `<script>window.PD_ICE_SERVERS=${payload};</script></head>`);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.type('html').send(html);
  } catch (error) { next(error); }
});
app.get('/favicon.ico', (req, res) => res.status(204).end());

app.post('/api/register', async (req, res, next) => {
  try {
    const username = cleanName(req.body.username), password = String(req.body.password || '');
    if (!/^[A-Za-z0-9_]{4,24}$/.test(username)) return fail(res, 400, 'Username must be 4–24 characters: letters, numbers, or underscores.');
    if (password.length < 8 || password.length > 200) return fail(res, 400, 'Password must be at least 8 characters.');
    const passwordHash = await bcrypt.hash(password, 12);
    const q = await pool.query(
      'INSERT INTO users(username,username_key,password_hash) VALUES($1,$2,$3) RETURNING id,username',
      [username, username.toLowerCase(), passwordHash]
    );
    const token = randomToken();
    await pool.query(
      "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+($3||' days')::interval)",
      [hashToken(token), q.rows[0].id, String(SESSION_DAYS)]
    );
    res.status(201).json({ token, user: { username: q.rows[0].username } });
  } catch (error) {
    if (error.code === '23505') return fail(res, 409, 'That username is already taken.');
    next(error);
  }
});
app.post('/api/login', async (req, res, next) => {
  try {
    const username = cleanName(req.body.username).toLowerCase(), password = String(req.body.password || '');
    const q = await pool.query('SELECT id,username,password_hash FROM users WHERE username_key=$1', [username]);
    if (!q.rowCount || !(await bcrypt.compare(password, q.rows[0].password_hash))) return fail(res, 401, 'Incorrect username or password.');
    const token = randomToken();
    await pool.query(
      "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+($3||' days')::interval)",
      [hashToken(token), q.rows[0].id, String(SESSION_DAYS)]
    );
    res.json({ token, user: { username: q.rows[0].username } });
  } catch (error) { next(error); }
});
app.post('/api/logout', auth, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM sessions WHERE token_hash=$1', [hashToken(bearer(req))]);
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.get('/api/saves', auth, async (req, res, next) => {
  try {
    const q = await pool.query('SELECT slot,data,updated_at,version FROM saves WHERE user_id=$1', [req.user.id]);
    const saves = {};
    for (const row of q.rows) saves[row.slot] = {
      data: row.data,
      updatedAt: row.updated_at,
      version: Number(row.version)
    };
    res.json({ saves });
  } catch (error) { next(error); }
});
app.put('/api/saves', auth, async (req, res, next) => {
  let client;
  try {
    client = await pool.connect();
    const slot = String(req.body.slot || '');
    const data = req.body.data;
    if (!validSlot(slot)) return fail(res, 400, 'Invalid save slot.');
    if (!data || typeof data !== 'object' || Array.isArray(data)) return fail(res, 400, 'Save data must be a JSON object.');
    const raw = JSON.stringify(data);
    if (Buffer.byteLength(raw, 'utf8') > MAX_SAVE_BYTES) return fail(res, 413, 'Save is too large.');

    // expectedVersion / expectedUpdatedAt are optional for old clients. New clients should
    // send the version returned by GET /api/saves to prevent silent overwrites.
    const hasExpectedVersion = Object.prototype.hasOwnProperty.call(req.body, 'expectedVersion');
    const expectedVersion = hasExpectedVersion ? Number(req.body.expectedVersion) : null;
    if (hasExpectedVersion && (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0)) {
      return fail(res, 400, 'Invalid save version.');
    }
    const expectedUpdatedAt = req.body.expectedUpdatedAt ? new Date(req.body.expectedUpdatedAt) : null;
    if (req.body.expectedUpdatedAt && Number.isNaN(expectedUpdatedAt.getTime())) return fail(res, 400, 'Invalid save timestamp.');

    await client.query('BEGIN');
    // Serialize even first-time writes where SELECT ... FOR UPDATE has no row to lock.
    // Transaction-scoped advisory locks prevent two version-0 writes racing to create a slot.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1),hashtext($2))', [String(req.user.id), slot]);
    const current = await client.query('SELECT version,updated_at,data FROM saves WHERE user_id=$1 AND slot=$2 FOR UPDATE', [req.user.id, slot]);
    const currentVersion = current.rowCount ? Number(current.rows[0].version) : 0;
    const incomingSavedAt = Number(data.savedAt);
    const currentSavedAt = current.rowCount ? Number(current.rows[0].data && current.rows[0].data.savedAt) : 0;
    const olderThanCurrent = Number.isFinite(incomingSavedAt) && incomingSavedAt > 0 &&
      Number.isFinite(currentSavedAt) && currentSavedAt > 0 && incomingSavedAt < currentSavedAt;
    const stale = (hasExpectedVersion && expectedVersion !== currentVersion) || olderThanCurrent ||
      (expectedUpdatedAt && (!current.rowCount || new Date(current.rows[0].updated_at).getTime() !== expectedUpdatedAt.getTime()));
    if (stale) {
      await client.query('ROLLBACK');
      return fail(res, 409, 'This save was updated elsewhere. Reload the latest save before saving again.', {
        currentVersion,
        currentUpdatedAt: current.rowCount ? current.rows[0].updated_at : null
      });
    }
    const saved = await client.query(
      `INSERT INTO saves(user_id,slot,data,version,updated_at) VALUES($1,$2,$3::jsonb,1,NOW())
       ON CONFLICT(user_id,slot) DO UPDATE SET data=EXCLUDED.data,version=saves.version+1,updated_at=NOW()
       RETURNING version,updated_at`,
      [req.user.id, slot, raw]
    );
    await client.query('COMMIT');
    res.json({ ok: true, slot, version: Number(saved.rows[0].version), updatedAt: saved.rows[0].updated_at });
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) { /* transaction may already be closed */ }
    next(error);
  } finally { if (client) client.release(); }
});

app.get('/api/friends', auth, async (req, res, next) => {
  try {
    const [friends, incoming] = await Promise.all([
      pool.query(`SELECT u.username FROM friendships f JOIN users u ON u.id=CASE WHEN f.user_low=$1 THEN f.user_high ELSE f.user_low END WHERE (f.user_low=$1 OR f.user_high=$1) AND f.status='accepted' ORDER BY u.username`, [req.user.id]),
      pool.query(`SELECT u.username FROM friendships f JOIN users u ON u.id=f.requested_by WHERE (f.user_low=$1 OR f.user_high=$1) AND f.status='pending' AND f.requested_by<>$1 ORDER BY f.created_at`, [req.user.id])
    ]);
    res.json({ friends: friends.rows, incoming: incoming.rows.map(row => ({ from: row.username })) });
  } catch (error) { next(error); }
});
app.post('/api/friends/request', auth, async (req, res, next) => {
  try {
    const name = cleanName(req.body.username);
    const target = await pool.query('SELECT id FROM users WHERE username_key=$1', [name.toLowerCase()]);
    if (!target.rowCount) return fail(res, 404, 'Username not found.');
    const targetId = target.rows[0].id;
    if (String(targetId) === String(req.user.id)) return fail(res, 400, 'You cannot add yourself.');
    const [low, high] = pair(req.user.id, targetId);
    const old = await pool.query('SELECT status,requested_by FROM friendships WHERE user_low=$1 AND user_high=$2', [low, high]);
    if (old.rowCount) {
      if (old.rows[0].status === 'accepted') return fail(res, 409, 'You are already friends.');
      if (String(old.rows[0].requested_by) === String(targetId)) {
        await pool.query("UPDATE friendships SET status='accepted' WHERE user_low=$1 AND user_high=$2", [low, high]);
        return res.json({ ok: true, accepted: true });
      }
      return fail(res, 409, 'Friend request already sent.');
    }
    await pool.query("INSERT INTO friendships(user_low,user_high,requested_by,status) VALUES($1,$2,$3,'pending')", [low, high, req.user.id]);
    res.json({ ok: true });
  } catch (error) { next(error); }
});
app.post('/api/friends/accept', auth, async (req, res, next) => {
  try {
    const name = cleanName(req.body.username);
    const target = await pool.query('SELECT id FROM users WHERE username_key=$1', [name.toLowerCase()]);
    if (!target.rowCount) return fail(res, 404, 'Username not found.');
    if (String(target.rows[0].id) === String(req.user.id)) return fail(res, 400, 'Invalid friend request.');
    const [low, high] = pair(req.user.id, target.rows[0].id);
    const q = await pool.query("UPDATE friendships SET status='accepted' WHERE user_low=$1 AND user_high=$2 AND status='pending' AND requested_by<>$3 RETURNING user_low", [low, high, req.user.id]);
    if (!q.rowCount) return fail(res, 404, 'Incoming friend request not found.');
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.post('/api/party/create', auth, async (req, res, next) => {
  let client;
  let oldCodes = [];
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    oldCodes = await detachUserFromParties(client, req.user.id);
    let code = null;
    for (let i = 0; i < 8 && !code; i++) {
      const candidate = crypto.randomBytes(3).toString('hex').toUpperCase();
      try { await client.query('INSERT INTO parties(code,owner_id) VALUES($1,$2)', [candidate, req.user.id]); code = candidate; }
      catch (error) { if (error.code !== '23505') throw error; }
    }
    if (!code) throw new Error('Could not allocate a party code.');
    await client.query('INSERT INTO party_members(party_code,user_id) VALUES($1,$2)', [code, req.user.id]);
    await client.query('COMMIT');
    for (const oldCode of oldCodes) await pushPresence(oldCode);
    const party = await partyDetails(code);
    res.json({ party: { code: party.code, members: party.members } });
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) { /* ignore */ }
    next(error);
  } finally { if (client) client.release(); }
});
app.post('/api/party/join', auth, async (req, res, next) => {
  let client;
  let oldCodes = [];
  try {
    client = await pool.connect();
    const code = cleanName(req.body.code).toUpperCase();
    if (!validPartyCode(code)) return fail(res, 400, 'Enter a valid six-character party code.');
    await client.query('BEGIN');
    const partyRow = await client.query('SELECT code FROM parties WHERE code=$1 FOR UPDATE', [code]);
    if (!partyRow.rowCount) { await client.query('ROLLBACK'); return fail(res, 404, 'Party not found.'); }
    const count = await client.query('SELECT COUNT(*)::int AS n FROM party_members WHERE party_code=$1', [code]);
    const alreadyMember = await client.query('SELECT 1 FROM party_members WHERE party_code=$1 AND user_id=$2', [code, req.user.id]);
    if (alreadyMember.rowCount) {
      await client.query('COMMIT');
      const existingParty = await partyDetails(code);
      return res.json({ party: { code: existingParty.code, members: existingParty.members } });
    }
    if (count.rows[0].n >= 8) { await client.query('ROLLBACK'); return fail(res, 409, 'That party is full.'); }
    oldCodes = await detachUserFromParties(client, req.user.id);
    await client.query('INSERT INTO party_members(party_code,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [code, req.user.id]);
    await client.query('COMMIT');
    for (const oldCode of oldCodes) if (oldCode !== code) await pushPresence(oldCode);
    const party = await partyDetails(code);
    res.json({ party: { code: party.code, members: party.members } });
    await pushPresence(code);
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) { /* ignore */ }
    next(error);
  } finally { if (client) client.release(); }
});
app.get('/api/party/:code', auth, async (req, res, next) => {
  try {
    const code = String(req.params.code).toUpperCase();
    const member = await pool.query('SELECT 1 FROM party_members WHERE party_code=$1 AND user_id=$2', [code, req.user.id]);
    if (!member.rowCount) return fail(res, 403, 'You are not in that party.');
    const party = await partyDetails(code);
    if (!party) return fail(res, 404, 'Party not found.');
    res.json({ party: { code: party.code, members: party.members } });
  } catch (error) { next(error); }
});
app.post('/api/party/leave', auth, async (req, res, next) => {
  let client;
  try {
    client = await pool.connect();
    const code = cleanName(req.body.code).toUpperCase();
    if (!validPartyCode(code)) return fail(res, 400, 'Invalid party code.');
    await client.query('BEGIN');
    const party = await client.query('SELECT owner_id FROM parties WHERE code=$1 FOR UPDATE', [code]);
    if (!party.rowCount) { await client.query('COMMIT'); return res.json({ ok: true }); }
    await client.query('DELETE FROM party_members WHERE party_code=$1 AND user_id=$2', [code, req.user.id]);
    const remaining = await client.query('SELECT user_id FROM party_members WHERE party_code=$1 ORDER BY joined_at LIMIT 1', [code]);
    if (!remaining.rowCount) await client.query('DELETE FROM parties WHERE code=$1', [code]);
    else if (String(party.rows[0].owner_id) === String(req.user.id)) await client.query('UPDATE parties SET owner_id=$2 WHERE code=$1', [code, remaining.rows[0].user_id]);
    await client.query('COMMIT');
    res.json({ ok: true });
    await pushPresence(code);
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (_) { /* ignore */ }
    next(error);
  } finally { if (client) client.release(); }
});

server.on('upgrade', async (req, socket, head) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname !== '/ws') { socket.destroy(); return; }
    const origin = req.headers.origin;
    if (origin) {
      const originUrl = new URL(origin);
      const allowed = new Set([req.headers.host, ...(String(process.env.ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean))]);
      if (!allowed.has(originUrl.host)) { socket.write('HTTP/1.1 403 Forbidden\r\n\r\n'); socket.destroy(); return; }
    }
    const token = url.searchParams.get('token');
    const user = await getUserByToken(token);
    if (!user) { socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n'); socket.destroy(); return; }
    wss.handleUpgrade(req, socket, head, ws => { ws.user = user; wss.emit('connection', ws, req); });
  } catch (_) { socket.destroy(); }
});
wss.on('connection', async ws => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  const userId = String(ws.user.id);
  ws.connectionId = crypto.randomUUID();
  if (!sockets.has(userId)) sockets.set(userId, new Set());
  const userSockets = sockets.get(userId);
  const wasOffline = userSockets.size === 0;
  userSockets.add(ws);
  if (wasOffline) {
    try {
      const parties = await pool.query('SELECT party_code FROM party_members WHERE user_id=$1', [userId]);
      for (const row of parties.rows) await pushPresence(row.party_code);
    } catch (error) { console.warn('Could not publish party online presence:', error.message); }
  }
  ws.on('message', async raw => {
    try {
      const message = JSON.parse(raw.toString());
      if (!message || typeof message.type !== 'string') return;
      if (message.type === 'party-watch') {
        const code = String(message.code || '').toUpperCase();
        if (!validPartyCode(code)) return;
        const member = await pool.query('SELECT 1 FROM party_members WHERE party_code=$1 AND user_id=$2', [code, userId]);
        if (!member.rowCount) return;
        ws.partyCode = code;
        const party = await partyDetails(code);
        if (party) send(ws, { type: 'party-presence', party: { code: party.code, members: party.members } });
        await pushPresence(code);
        return;
      }
      if (message.type === 'party-host-election') {
        const code = String(message.code || '').toUpperCase();
        const session = String(message.session || '');
        const originalHost = String(message.host || '').trim().toLowerCase();
        if (!validPartyCode(code) || !session || session.length > 96 || !/^[a-z0-9_]{4,24}$/.test(originalHost)) return;
        const client = await pool.connect();
        let result;
        try {
          await client.query('BEGIN');
          const party = await client.query('SELECT code FROM parties WHERE code=$1 FOR UPDATE', [code]);
          if (!party.rowCount) { await client.query('ROLLBACK'); return; }
          const member = await client.query('SELECT 1 FROM party_members WHERE party_code=$1 AND user_id=$2', [code, userId]);
          if (!member.rowCount) { await client.query('ROLLBACK'); return; }
          const members = await client.query(
            'SELECT u.id,u.username,pm.joined_at FROM party_members pm JOIN users u ON u.id=pm.user_id WHERE pm.party_code=$1 ORDER BY pm.joined_at,u.id',
            [code]
          );
          const original = members.rows.find(row => row.username.toLowerCase() === originalHost);
          const originalOnline = original && (sockets.get(String(original.id)) || new Set()).size > 0;
          const candidate = originalOnline ? original : members.rows.find(row =>
            row.username.toLowerCase() !== originalHost && (sockets.get(String(row.id)) || new Set()).size > 0
          );
          if (!candidate) {
            result = { type: 'party-host-election', code, session, target: '', granted: false, reason: 'no-online-candidate' };
          } else {
            let granted = false;
            if (String(candidate.id) === userId) {
              const claim = await client.query(
                `INSERT INTO party_host_claims(party_code,session_id,candidate_user_id,claimant_connection_id,lease_until)
                 VALUES($1,$2,$3,$4,NOW()+INTERVAL '12 seconds')
                 ON CONFLICT(party_code,session_id) DO UPDATE
                 SET candidate_user_id=EXCLUDED.candidate_user_id,
                     claimant_connection_id=EXCLUDED.claimant_connection_id,
                     lease_until=EXCLUDED.lease_until
                 WHERE party_host_claims.lease_until<=NOW()
                 RETURNING claimant_connection_id`,
                [code, session, candidate.id, ws.connectionId]
              );
              granted = claim.rowCount === 1 && claim.rows[0].claimant_connection_id === ws.connectionId;
            }
            result = { type: 'party-host-election', code, session, target: candidate.username, granted };
          }
          await client.query('COMMIT');
        } catch (error) {
          try { await client.query('ROLLBACK'); } catch (_) {}
          throw error;
        } finally { client.release(); }
        send(ws, result);
        return;
      }
      if (message.type === 'signal') {
        const code = String(message.code || '').toUpperCase();
        const to = String(message.to || '').trim().toLowerCase();
        if (!validPartyCode(code) || !/^[a-z0-9_]{4,24}$/.test(to)) return;
        if (!message.signal || typeof message.signal !== 'object' || Array.isArray(message.signal)) return;
        const signalJson = JSON.stringify(message.signal);
        if (Buffer.byteLength(signalJson, 'utf8') > MAX_SIGNAL_BYTES) return;
        const member = await pool.query(
          'SELECT u.username FROM party_members pm JOIN users u ON u.id=pm.user_id WHERE pm.party_code=$1 AND pm.user_id=$2',
          [code, userId]
        );
        if (!member.rowCount) return;
        const target = await pool.query(
          'SELECT u.id FROM party_members pm JOIN users u ON u.id=pm.user_id WHERE pm.party_code=$1 AND u.username_key=$2',
          [code, to]
        );
        if (!target.rowCount) return;
        const packet = { type: 'signal', code, from: member.rows[0].username, fromKey: member.rows[0].username.toLowerCase(), signal: message.signal };
        for (const peer of sockets.get(String(target.rows[0].id)) || []) send(peer, packet);
      }
    } catch (error) { console.warn('WebSocket message rejected:', error.message); }
  });
  ws.on('close', async () => {
    const set = sockets.get(userId);
    if (set) { set.delete(ws); if (!set.size) sockets.delete(userId); }
    if (!set || !set.size) {
      try {
        const parties = await pool.query('SELECT party_code FROM party_members WHERE user_id=$1', [userId]);
        for (const row of parties.rows) await pushPresence(row.party_code);
      } catch (error) { console.warn('Could not publish party offline presence:', error.message); }
    }
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  if (err instanceof SyntaxError && Object.prototype.hasOwnProperty.call(err, 'body')) return fail(res, 400, 'Invalid JSON request.');
  res.status(500).json({ error: process.env.NODE_ENV === 'production' ? 'Server error. Please try again.' : err.message });
});

async function main() {
  await pool.query(schema);
  await pool.query('DELETE FROM sessions WHERE expires_at<=NOW()');
  server.listen(PORT, '0.0.0.0', () => console.log(`Planetary Dominion listening on ${PORT}`));
}
main().catch(error => { console.error('Startup failed', error); process.exit(1); });
process.on('SIGTERM', () => server.close(() => pool.end()));
process.on('SIGINT', () => server.close(() => pool.end()));