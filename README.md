# Planetary Dominion — online deployment

This package preserves the existing Planetary Dominion game and adds the Node.js service its online UI expects. It is designed for **GitHub + Render + Render PostgreSQL**. It does not use OneCompiler.

## What's included

- `index.html` — the game, with its original gameplay and UI retained; the WebRTC ICE server list is now injected by the server.
- `server.js` — account registration/login, hashed passwords, expiring bearer sessions, cloud saves, friend requests, parties (up to 8 accounts), authenticated WebSocket presence/signaling, health check, and optional TURN configuration.
- `package.json` — Node dependencies and start command.
- `render.yaml` — Render web service and PostgreSQL blueprint.

## Deploy (one step at a time)

1. Create a new **private or public GitHub repository** named `planetary-dominion` and upload all files in this folder to its root. Do not upload `node_modules` or `.env`.
2. In Render, choose **New → Blueprint**, connect that GitHub repository, and apply `render.yaml`. Render will create the Node web service and PostgreSQL database. The blueprint uses a paid starter service and basic database; check current Render pricing before confirming.
3. In the Render service's Environment page, set the TURN values described below if you have a TURN provider. Deploy and wait for `/health` to report `{"ok":true,...}`.
4. Open the Render URL in Safari or a desktop browser. Create an account. Have a friend open the same URL on their own device, create their own account, send/accept a friend request, create/join a party, then the host starts a multiplayer game and invites the party friend.

## TURN relay configuration

The game can connect directly using STUN, but some NATs/firewalls require TURN. Add these environment variables in Render:

- `TURN_URLS` — comma-separated TURN URLs, e.g. `turn:turn.example.com:3478?transport=udp,turns:turn.example.com:5349?transport=tcp`
- `TURN_USERNAME` — username supplied by your TURN provider
- `TURN_CREDENTIAL` — credential supplied by your TURN provider

The backend passes these to the browser as ICE server settings. For a public production service, use a TURN provider that issues **short-lived credentials**; static long-lived credentials injected into a browser are visible to users. The current backend supports provider-issued credentials configured in Render, but does not itself mint time-limited credentials. Do not publish a TURN secret in GitHub.

## Important limitations / security notes

- Multiplayer game state is still peer-to-peer WebRTC with one player's browser acting as authoritative host. The Node server handles accounts, parties, and signaling; it does not simulate or authoritatively validate the game world. A host disconnect ends the shared session.
- Friends and party membership are stored in PostgreSQL. WebSocket presence is process-local; run one Render instance for this starter deployment. Multi-instance scaling would require shared pub/sub (such as Redis) and sticky/centralized presence.
- Accounts use bcrypt password hashes and random opaque session tokens stored as SHA-256 hashes. Sessions expire after 30 days. Use unique passwords.
- Render's ephemeral filesystem is not used for saves; all cloud saves are stored in PostgreSQL. Local browser saves remain available offline.
- Back up your database. A hosted service is not a substitute for backups.
- The browser still uses the existing Three.js CDN fallback. A CDN outage can prevent the 3D scene from loading.

## Local testing

Requires Node.js 20+ and PostgreSQL. Set `DATABASE_URL` and `SESSION_SECRET`, then:

```sh
npm install
npm start
```

Open `http://localhost:3000`. If no TURN environment variables are set, STUN-only connection is used.
