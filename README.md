# Planetary Dominion — online deployment

This package preserves the existing Planetary Dominion game and adds the Node.js service its online UI expects. It is designed for **GitHub + Render + Render PostgreSQL**. It does not use OneCompiler.

## What's included

- `index.html` — the game, with its original gameplay and UI retained; the WebRTC ICE server list is now injected by the server.
- `server.js` — account registration/login, hashed passwords, expiring bearer sessions, cloud saves, friend requests, parties (up to 8 accounts), authenticated WebSocket presence/signaling, health check, and optional TURN configuration.
- `package.json` — Node dependencies and start command.
- `render.yaml` — Render web service and PostgreSQL blueprint.

## Existing deployment (do not create a replacement)

This is the existing Planetary Dominion project. Continue working in the current repository and Render service; do not create a replacement repository, game, database, or Render service.

- GitHub repository: https://github.com/LilLeeFR/planetary-dominion
- Main branch: main
- Live game: https://planetary-dominion.onrender.com
- Render automatically deploys updates merged into main.
- For each change, use a feature branch, run the full GitHub Actions checks, merge only complete work, and verify the matching Render deployment reaches Live.
- Keep player saves and the existing PostgreSQL database. Do not reset production data as a development shortcut.

For the latest stage status, exact commit/deployment IDs, continuation rules, and known external testing limits, read CHATGPT_HANDOFF.md and MASTER_PROMPT_ACCEPTANCE.md.

## TURN relay configuration

The game can connect directly using STUN, but some NATs/firewalls require TURN. Add these environment variables in Render:

- `TURN_URLS` — comma-separated TURN URLs, e.g. `turn:turn.example.com:3478?transport=udp,turns:turn.example.com:5349?transport=tcp`
- `TURN_USERNAME` — username supplied by your TURN provider
- `TURN_CREDENTIAL` — credential supplied by your TURN provider

The backend passes these to the browser as ICE server settings. For a public production service, use a TURN provider that issues **short-lived credentials**; static long-lived credentials injected into a browser are visible to users. The current backend supports provider-issued credentials configured in Render, but does not itself mint time-limited credentials. Do not publish a TURN secret in GitHub.

## Important limitations / security notes

- Multiplayer game state is still peer-to-peer WebRTC with one player's browser acting as authoritative host. The Node server handles accounts, parties, and signaling; it does not simulate or authoritatively validate the game world. If a guest's WebRTC connection drops while the host is still active, party signaling can request a replacement peer connection. If the host application/browser shuts down, the client-side host succession path can elect an online party member from the latest replicated snapshot using a PostgreSQL-coordinated single-connection claim. This is best-effort rather than server-authoritative: unsynchronized changes may be lost, and no successor is available if every eligible member is offline.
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


## Current project continuation status

Stages 34–73 are recorded complete. Stage 71 adds a biome-accented City Center and discovered-only map exit routing; Stage 72 adds biological gallery detail and 30-section requirement traceability; Stage 73 adds physical orbital stations and planetary defense turrets. The latest verified main release is Stage 73 at `ec62fbb2cec3ac277681fbace750efa43afb523a`; PR #70 and main CI passed validation plus PostgreSQL/browser integration, and Render deployment `dep-dc8q3ve417fc73a42an0` is Live. Stage 74 adds a replayable 3D tactical space battle view on branch `stage-74-tactical-space-battles`; its full validation is in progress. Before further work, inspect the actual main HEAD, Actions, and Render deployment. The master-prompt acceptance and requirement-traceability documents record implementation status and outstanding physical-device/production verification.

- [Download the full project ZIP](https://github.com/LilLeeFR/planetary-dominion/archive/refs/heads/main.zip)
- [Continue from the ChatGPT handoff guide](https://github.com/LilLeeFR/planetary-dominion/blob/main/CHATGPT_HANDOFF.md)
- [Review the 28-point acceptance matrix and 30-section requirement traceability checklist](https://github.com/LilLeeFR/planetary-dominion/blob/main/MASTER_PROMPT_ACCEPTANCE.md)
