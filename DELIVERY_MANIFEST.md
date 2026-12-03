# Planetary Dominion — Delivery Manifest

**Release source:** `main`  
**Project:** Existing Planetary Dominion browser game and Node.js backend  
**Live deployment:** https://planetary-dominion.onrender.com

## Download and access

- **Complete repository ZIP:** https://github.com/LilLeeFR/planetary-dominion/archive/refs/heads/main.zip
- **Repository:** https://github.com/LilLeeFR/planetary-dominion
- **Standalone browser game:** open `index.html.html` locally, or use the in-game startup screen's **COPY ALL HTML CODE** / **DOWNLOAD COMPLETE HTML** actions.
- **Live game:** https://planetary-dominion.onrender.com
- **Continuation guide:** [CHATGPT_HANDOFF.md](CHATGPT_HANDOFF.md)
- **Acceptance matrix:** [MASTER_PROMPT_ACCEPTANCE.md](MASTER_PROMPT_ACCEPTANCE.md)
- **One-to-one master-prompt checklist:** [MASTER_PROMPT_REQUIREMENT_TRACEABILITY.md](MASTER_PROMPT_REQUIREMENT_TRACEABILITY.md)

The GitHub ZIP link packages the complete current `main` branch, including game source, standalone HTML, backend, database schema/migrations, tests, CI workflow, deployment configuration, and project documentation. Download it from GitHub to get the exact committed repository contents; no production database credentials or secrets are included.

## Run locally

Requirements: Node.js 20+ and PostgreSQL.

1. Create a local PostgreSQL database.
2. Set `DATABASE_URL` and a strong `SESSION_SECRET` in your shell.
3. Run `npm install`.
4. Run `npm start`.
5. Open http://localhost:3000.

Without TURN environment variables, the app uses its configured STUN fallback. For broader peer connectivity, configure provider-issued TURN credentials in the hosting environment. Never commit secrets.

## Deployment and data safety

- Existing GitHub repository: `LilLeeFR/planetary-dominion`, branch `main`.
- Existing Render service: `planetary-dominion`.
- Keep the existing PostgreSQL database and player saves. Do not create a replacement service/database or reset production data.
- The Render deployment is configured for automatic deployment from `main`.
- Multiplayer game simulation is peer-to-peer with a browser host; the backend provides accounts, persistence, party coordination, and signaling. It is not a server-authoritative game simulation.

## Automated verification and remaining sign-off

The latest verified Stage 78 code commit `0f84a8d5020ef440318f67e91ebd297b86a97d7e` passed GitHub Actions run #675 (both validation and backend-integration jobs) and is confirmed Live on Render as deployment `dep-dc8rbbehg3cs73dr3no0`.

Automated desktop and touch-emulated browser tests are not equivalent to these remaining external checks:

- Physical iPad Safari touch, performance, memory, thermal, and long-session testing.
- Physical Xbox controller navigation and gameplay testing.
- Full human desktop playthrough and art/visual review.
- Real two-device multiplayer disconnect/reconnect and host recovery.
- Production account and PostgreSQL cloud-save round-trip verification.

Do not describe the game as fully signed off until those tests are performed and recorded.
