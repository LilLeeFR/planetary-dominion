'use strict';
const express = require('express');
const http = require('http');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const { WebSocketServer } = require('ws');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const PORT = Number(process.env.PORT || 3000);
const SESSION_DAYS = 30;
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) throw new Error('DATABASE_URL is required in production');
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is required in production');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL && !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined, max: 10 });
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '8mb', strict: true }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));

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
 data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(user_id, slot)
);
CREATE TABLE IF NOT EXISTS friendships (
 user_low BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 user_high BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 requested_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 status TEXT NOT NULL CHECK(status IN ('pending','accepted')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 PRIMARY KEY(user_low,user_high), CHECK(user_low < user_high)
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
`;
const hashToken = t => crypto.createHash('sha256').update(t).digest('hex');
const randomToken = () => crypto.randomBytes(32).toString('base64url');
const cleanName = v => String(v || '').trim();
const validSlot = s => ['autosave','legacy','slot1','slot2','slot3'].includes(s);
function fail(res, status, error) { return res.status(status).json({ error }); }
async function getUserByToken(token) {
 if (!token) return null;
 const q = await pool.query(`SELECT u.id,u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW()`, [hashToken(token)]);
 return q.rows[0] || null;
}
function bearer(req) { const h = req.headers.authorization || ''; return h.startsWith('Bearer ') ? h.slice(7) : ''; }
async function auth(req,res,next) { try { const u=await getUserByToken(bearer(req)); if(!u)return fail(res,401,'Please sign in again.'); req.user=u; next(); } catch(e){next(e)} }
function pair(a,b){const x=BigInt(a),y=BigInt(b);return x<y?[x.toString(),y.toString()]:[y.toString(),x.toString()]}
async function areFriends(a,b){if(String(a)===String(b))return true;const [lo,hi]=pair(a,b);const q=await pool.query("SELECT 1 FROM friendships WHERE user_low=$1 AND user_high=$2 AND status='accepted'",[lo,hi]);return !!q.rowCount}
async function partyDetails(code){
 const p=await pool.query('SELECT code,owner_id FROM parties WHERE code=$1',[code]); if(!p.rowCount)return null;
 const m=await pool.query('SELECT u.username, u.id FROM party_members pm JOIN users u ON u.id=pm.user_id WHERE pm.party_code=$1 ORDER BY pm.joined_at',[code]);
 return {code:p.rows[0].code,ownerId:String(p.rows[0].owner_id),members:m.rows.map(x=>({username:x.username,isHost:String(x.id)===String(p.rows[0].owner_id)}))};
}
const sockets=new Map(); // user id -> Set<WebSocket>
function send(ws,obj){if(ws&&ws.readyState===1)ws.send(JSON.stringify(obj))}
async function broadcastParty(code,obj){const q=await pool.query('SELECT user_id FROM party_members WHERE party_code=$1',[code]);for(const r of q.rows)for(const ws of sockets.get(String(r.user_id))||[])send(ws,obj)}
async function pushPresence(code){const party=await partyDetails(code);if(party)await broadcastParty(code,{type:'party-presence',party:{code:party.code,members:party.members}})}

app.get('/health',(req,res)=>res.json({ok:true,service:'planetary-dominion'}));
app.get('/api/rtc-config',(req,res)=>res.json({iceServers:iceServers()}));
function iceServers(){
 const urls=String(process.env.TURN_URLS||'').split(',').map(x=>x.trim()).filter(Boolean);
 const servers=[{urls:'stun:stun.l.google.com:19302'}];
 if(urls.length && process.env.TURN_USERNAME && process.env.TURN_CREDENTIAL) servers.push({urls,username:process.env.TURN_USERNAME,credential:process.env.TURN_CREDENTIAL});
 return servers;
}
// Inject server-provided ICE settings into the existing game HTML. TURN secrets are only sent to browsers
// that need WebRTC; use short-lived credentials from a TURN provider for a public production deployment.
app.get('/',(req,res)=>{
 const fs=require('fs'); const path=require('path');
 const file=path.join(__dirname,'index.html');
 let html=fs.readFileSync(file,'utf8');
 const payload=JSON.stringify(iceServers()).replace(/</g,'\\u003c');
 html=html.replace('</head>',`<script>window.PD_ICE_SERVERS=${payload};</script></head>`);
 res.setHeader('Cache-Control','no-cache'); res.type('html').send(html);
});
app.use(express.static(__dirname,{index:false, etag:true, maxAge: process.env.NODE_ENV==='production'?'1h':0}));

app.post('/api/register',async(req,res,next)=>{try{
 const username=cleanName(req.body.username),password=String(req.body.password||'');
 if(!/^[A-Za-z0-9_]{4,24}$/.test(username))return fail(res,400,'Username must be 4–24 characters: letters, numbers, or underscores.');
 if(password.length<8||password.length>200)return fail(res,400,'Password must be at least 8 characters.');
 const ph=await bcrypt.hash(password,12);const q=await pool.query('INSERT INTO users(username,username_key,password_hash) VALUES($1,$2,$3) RETURNING id,username',[username,username.toLowerCase(),ph]);
 const token=randomToken();await pool.query('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+($3||\' days\')::interval)',[hashToken(token),q.rows[0].id,String(SESSION_DAYS)]);
 res.status(201).json({token,user:{username:q.rows[0].username}});
 }catch(e){if(e.code==='23505')return fail(res,409,'That username is already taken.');next(e)}});
app.post('/api/login',async(req,res,next)=>{try{
 const username=cleanName(req.body.username).toLowerCase(),password=String(req.body.password||'');
 const q=await pool.query('SELECT id,username,password_hash FROM users WHERE username_key=$1',[username]);
 if(!q.rowCount||!(await bcrypt.compare(password,q.rows[0].password_hash)))return fail(res,401,'Incorrect username or password.');
 const token=randomToken();await pool.query('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+($3||\' days\')::interval)',[hashToken(token),q.rows[0].id,String(SESSION_DAYS)]);
 res.json({token,user:{username:q.rows[0].username}});
 }catch(e){next(e)}});
app.post('/api/logout',auth,async(req,res,next)=>{try{await pool.query('DELETE FROM sessions WHERE token_hash=$1',[hashToken(bearer(req))]);res.json({ok:true})}catch(e){next(e)}});
app.get('/api/saves',auth,async(req,res,next)=>{try{const q=await pool.query('SELECT slot,data,updated_at FROM saves WHERE user_id=$1',[req.user.id]);const saves={};for(const r of q.rows)saves[r.slot]={data:r.data,updatedAt:r.updated_at};res.json({saves})}catch(e){next(e)}});
app.put('/api/saves',auth,async(req,res,next)=>{try{
 const slot=String(req.body.slot||'');if(!validSlot(slot))return fail(res,400,'Invalid save slot.');const data=req.body.data;if(!data||typeof data!=='object'||Array.isArray(data))return fail(res,400,'Save data must be a JSON object.');
 const raw=JSON.stringify(data);if(Buffer.byteLength(raw)>5*1024*1024)return fail(res,413,'Save is too large.');
 await pool.query(`INSERT INTO saves(user_id,slot,data) VALUES($1,$2,$3::jsonb) ON CONFLICT(user_id,slot) DO UPDATE SET data=EXCLUDED.data,updated_at=NOW()`,[req.user.id,slot,raw]);res.json({ok:true,slot});
 }catch(e){next(e)}});
app.get('/api/friends',auth,async(req,res,next)=>{try{
 const [friends,incoming]=await Promise.all([
 pool.query(`SELECT u.username FROM friendships f JOIN users u ON u.id=CASE WHEN f.user_low=$1 THEN f.user_high ELSE f.user_low END WHERE (f.user_low=$1 OR f.user_high=$1) AND f.status='accepted' ORDER BY u.username`,[req.user.id]),
 pool.query(`SELECT u.username FROM friendships f JOIN users u ON u.id=f.requested_by WHERE (f.user_low=$1 OR f.user_high=$1) AND f.status='pending' AND f.requested_by<>$1 ORDER BY f.created_at`,[req.user.id])
 ]);res.json({friends:friends.rows,incoming:incoming.rows.map(x=>({from:x.username}))});
 }catch(e){next(e)}});
app.post('/api/friends/request',auth,async(req,res,next)=>{try{
 const name=cleanName(req.body.username);const target=await pool.query('SELECT id FROM users WHERE username_key=$1',[name.toLowerCase()]);if(!target.rowCount)return fail(res,404,'Username not found.');const tid=target.rows[0].id;if(String(tid)===String(req.user.id))return fail(res,400,'You cannot add yourself.');
 const [lo,hi]=pair(req.user.id,tid);const old=await pool.query('SELECT status,requested_by FROM friendships WHERE user_low=$1 AND user_high=$2',[lo,hi]);
 if(old.rowCount){if(old.rows[0].status==='accepted')return fail(res,409,'You are already friends.');if(String(old.rows[0].requested_by)===String(tid)){await pool.query("UPDATE friendships SET status='accepted' WHERE user_low=$1 AND user_high=$2",[lo,hi]);return res.json({ok:true,accepted:true})}return fail(res,409,'Friend request already sent.');}
 await pool.query("INSERT INTO friendships(user_low,user_high,requested_by,status) VALUES($1,$2,$3,'pending')",[lo,hi,req.user.id]);res.json({ok:true});
 }catch(e){next(e)}});
app.post('/api/friends/accept',auth,async(req,res,next)=>{try{
 const name=cleanName(req.body.username);const target=await pool.query('SELECT id FROM users WHERE username_key=$1',[name.toLowerCase()]);if(!target.rowCount)return fail(res,404,'Username not found.');const [lo,hi]=pair(req.user.id,target.rows[0].id);
 const q=await pool.query("UPDATE friendships SET status='accepted' WHERE user_low=$1 AND user_high=$2 AND status='pending' AND requested_by<>$3 RETURNING user_low",[lo,hi,req.user.id]);if(!q.rowCount)return fail(res,404,'Incoming friend request not found.');res.json({ok:true});
 }catch(e){next(e)}});
app.post('/api/party/create',auth,async(req,res,next)=>{const c=await pool.connect();try{
 await c.query('BEGIN');await c.query('DELETE FROM party_members WHERE user_id=$1',[req.user.id]);let code;for(let i=0;i<8;i++){code=crypto.randomBytes(3).toString('hex').toUpperCase();try{await c.query('INSERT INTO parties(code,owner_id) VALUES($1,$2)',[code,req.user.id]);break}catch(e){if(e.code!=='23505')throw e;code=null}}if(!code)throw Error('Could not allocate a party code.');await c.query('INSERT INTO party_members(party_code,user_id) VALUES($1,$2)',[code,req.user.id]);await c.query('COMMIT');const party=await partyDetails(code);res.json({party:{code:party.code,members:party.members}});
 }catch(e){await c.query('ROLLBACK');next(e)}finally{c.release()}});
app.post('/api/party/join',auth,async(req,res,next)=>{const c=await pool.connect();try{
 const code=cleanName(req.body.code).toUpperCase();if(!/^[A-F0-9]{6}$/.test(code))return fail(res,400,'Enter a valid six-character party code.');await c.query('BEGIN');const p=await c.query('SELECT code FROM parties WHERE code=$1 FOR UPDATE',[code]);if(!p.rowCount){await c.query('ROLLBACK');return fail(res,404,'Party not found.')}const count=await c.query('SELECT COUNT(*)::int AS n FROM party_members WHERE party_code=$1',[code]);if(count.rows[0].n>=8){await c.query('ROLLBACK');return fail(res,409,'That party is full.')}await c.query('DELETE FROM party_members WHERE user_id=$1',[req.user.id]);await c.query('INSERT INTO party_members(party_code,user_id) VALUES($1,$2)',[code,req.user.id]);await c.query('COMMIT');const party=await partyDetails(code);res.json({party:{code:party.code,members:party.members}});await pushPresence(code);
 }catch(e){await c.query('ROLLBACK');next(e)}finally{c.release()}});
app.get('/api/party/:code',auth,async(req,res,next)=>{try{const code=String(req.params.code).toUpperCase();const member=await pool.query('SELECT 1 FROM party_members WHERE party_code=$1 AND user_id=$2',[code,req.user.id]);if(!member.rowCount)return fail(res,403,'You are not in that party.');const p=await partyDetails(code);if(!p)return fail(res,404,'Party not found.');res.json({party:{code:p.code,members:p.members}})}catch(e){next(e)}});
app.post('/api/party/leave',auth,async(req,res,next)=>{try{const code=cleanName(req.body.code).toUpperCase();const p=await pool.query('SELECT owner_id FROM parties WHERE code=$1',[code]);if(!p.rowCount)return res.json({ok:true});await pool.query('DELETE FROM party_members WHERE party_code=$1 AND user_id=$2',[code,req.user.id]);const remaining=await pool.query('SELECT user_id FROM party_members WHERE party_code=$1 ORDER BY joined_at LIMIT 1',[code]);if(!remaining.rowCount)await pool.query('DELETE FROM parties WHERE code=$1',[code]);else if(String(p.rows[0].owner_id)===String(req.user.id))await pool.query('UPDATE parties SET owner_id=$2 WHERE code=$1',[code,remaining.rows[0].user_id]);res.json({ok:true});await pushPresence(code)}catch(e){next(e)}});

server.on('upgrade',async(req,socket,head)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname!=='/ws'){socket.destroy();return}const token=u.searchParams.get('token');const user=await getUserByToken(token);if(!user){socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');socket.destroy();return}
 wss.handleUpgrade(req,socket,head,ws=>{ws.user=user;wss.emit('connection',ws,req)});
 }catch(e){socket.destroy()}});
wss.on('connection',(ws)=>{
 const uid=String(ws.user.id);if(!sockets.has(uid))sockets.set(uid,new Set());sockets.get(uid).add(ws);ws.partyCode=null;
 ws.on('message',async raw=>{try{
  const m=JSON.parse(raw.toString());if(!m||typeof m.type!=='string')return;
  if(m.type==='party-watch'){
   const code=String(m.code||'').toUpperCase();const member=await pool.query('SELECT 1 FROM party_members WHERE party_code=$1 AND user_id=$2',[code,uid]);if(!member.rowCount)return;
   ws.partyCode=code;const p=await partyDetails(code);if(p)send(ws,{type:'party-presence',party:{code:p.code,members:p.members}});await pushPresence(code);return;
  }
  if(m.type==='signal'){
   const code=String(m.code||'').toUpperCase(),to=String(m.to||'').toLowerCase();const member=await pool.query(`SELECT u.id,u.username FROM party_members pm JOIN users u ON u.id=pm.user_id WHERE pm.party_code=$1 AND pm.user_id=$2`,[code,uid]);if(!member.rowCount)return;
   const target=await pool.query(`SELECT u.id,u.username FROM party_members pm JOIN users u ON u.id=pm.user_id WHERE pm.party_code=$1 AND u.username_key=$2`,[code,to]);if(!target.rowCount)return;
   const sig=JSON.stringify(m.signal||{});if(sig.length>50000)return;
   const packet={type:'signal',code,from:member.rows[0].username,fromKey:member.rows[0].username.toLowerCase(),signal:m.signal};for(const peer of sockets.get(String(target.rows[0].id))||[])send(peer,packet);
  }
 }catch(e){console.warn('WebSocket message rejected:',e.message)}});
 ws.on('close',()=>{const set=sockets.get(uid);if(set){set.delete(ws);if(!set.size)sockets.delete(uid)}});
});

app.use((err,req,res,next)=>{console.error(err);if(res.headersSent)return next(err);res.status(500).json({error:process.env.NODE_ENV==='production'?'Server error. Please try again.':err.message})});
async function main(){await pool.query(schema);server.listen(PORT,'0.0.0.0',()=>console.log(`Planetary Dominion listening on ${PORT}`));}
main().catch(e=>{console.error('Startup failed',e);process.exit(1)});
process.on('SIGTERM',()=>server.close(()=>pool.end()));
