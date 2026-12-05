# US vs IRAN Chess · ranked online server

This is a small Node server for matchmaking, private room codes, Elo ratings and a leaderboard. It also relays moves for ranked and room matches, and checks every move with chess.js. A client cannot send an illegal move or claim a win it did not earn.

The **Direct link (P2P)** mode in the game still works with no server at all.

## Run it locally

```bash
npm install            # in the repo root, this installs chess.js
node server/server.mjs # listens on 127.0.0.1:8787, data in server/data/
```

In the game, open **Multiplayer → Ranked online**. Keep the server address `ws://localhost:8787` and pick a commander name. You can then do any of the following:

- **Find ranked match**: the queue pairs you with someone close to your rating. The rating window widens by 20 Elo for every second you wait.
- **Create room**: you get a five-letter code to send to a friend. Room games are casual and do not change Elo.
- **Join room**: enter a friend's code.

### Options

| flag / env var | default | meaning |
|---|---|---|
| `--port` / `PORT` | 8787 | TCP port |
| `--host` / `HOST` | 127.0.0.1 | bind address. Use `0.0.0.0` to accept LAN or internet connections |
| `--data` / `DATA` | `server/data` | folder for `players.json` (ratings) |
| `--grace` / `GRACE` | 30000 | milliseconds a disconnected player has to come back before forfeiting |
| `--maxip` / `MAXIP` | 20 | WebSocket connections allowed per client IP |
| `--origins` / `ORIGINS` | (any) | comma-separated Origin allowlist, e.g. `https://your.domain`. `file://` (Origin `null`) is always allowed |
| `--rate` / `RATE` | 40 | messages per second per connection before it is dropped |
| `--trustproxy` / `TRUSTPROXY` | off | set to `1` behind Caddy/nginx so the per-IP cap uses `X-Forwarded-For` |

### Endpoints

- `GET /health`: `{ok, rooms, queue, players}`
- `GET /leaderboard`: the top 50 by Elo
- `ws://…/ws`: the game socket (JSON messages, protocol below)

## Ratings

- Everyone starts at 1200.
- K is 40 for your first 10 rated games and 24 after that.
- Only ranked queue games are rated. A resignation, or a disconnect that runs past the grace period, counts as a loss.
- Each player gets a secret token on first connect, which the game stores. Reconnecting with the token resumes a game in progress.

## Hosting it publicly (not done for you)

Nothing has been deployed and no accounts were created. The `server/` folder is a self-contained package: `package.json`, `Dockerfile`, a post-deploy `check.mjs`, and ready-to-edit files in `server/deploy/`. `python3 tools/pack-server.py` writes `dist/usir-server-<version>.tar.gz`.

| Option | Files | Steps |
|---|---|---|
| Docker + Caddy (recommended) | `deploy/docker-compose.yml`, `deploy/Caddyfile` | Point a domain at the host, put `DOMAIN=your.domain` in `deploy/.env`, run `docker compose up -d` in `deploy/`. Caddy gets the TLS certificate. |
| Plain VPS + systemd | `deploy/usir.service`, `deploy/nginx.conf` | Copy `server/` to `/opt/usir-server`, `npm install --omit=dev`, create user `usir` and `/var/lib/usir`, enable the unit, put nginx or Caddy in front for TLS. |
| Fly.io / Railway / Render | `deploy/fly.toml.example`, `Dockerfile` | Build from the Dockerfile, mount a volume at `/data`, keep one always-on instance (rooms live in memory). |
| Home PC | none | `node server.mjs --host 0.0.0.0` and forward the port. Fine for friends; your IP is visible to players. |

Checklist before going public:
1. Run behind TLS; players then use `wss://your.domain/ws` in Multiplayer → Server.
2. Set `ORIGINS=https://your.domain` if you also host the game page, and `TRUSTPROXY=1` behind a proxy.
3. Back up the data folder (`players.json`); it is written atomically every 2 s and on SIGTERM.
4. Run `node check.mjs https://your.domain` after deploying; it checks `/health` and a WebSocket hello.
5. Run one instance only; matchmaking and rooms are in memory.

## Protocol (JSON over WebSocket)

Client → server:

- `hello {name, token?}`
- `create`
- `join {code}`
- `queue {nat}`
- `cancel`
- `start {w, b}` (room host only)
- `mv {o:{from, to, promotion?}}`
- `resign`
- `lb {n?}`
- `chat {m}`

Server → client:

- `welcome {id, name, elo, games, token}`
- `room {code}`
- `paired {code, role, opp}`
- `queued`
- `start {w, b, side, ranked, code, opp?}`
- `mv {o}`
- `resign`
- `over {res, why, ranked, delta, elo}`, where `res` is 1 for a White win, 0 for a Black win and 0.5 for a draw
- `away {grace}`
- `back`
- `resume {code, side, fen, w, b, ranked}`
- `left`
- `lb {rows, me}`
- `err {m}`

## Spectators and tournaments (0.21.0)

Client to server:
- `live`: list the matches in progress
- `watch {code}`: spectate a match
- `unwatch`: stop spectating
- `tcreate {name, size}`: create a tournament, where `size` is 4 or 8
- `tjoin {code}`: join a tournament
- `tstart`: start the bracket early (host only, needs 2 or more players)
- `tleave`: leave a tournament
- `tget`: request the tournament state

Server to client:
- `live {rows}`: the matches in progress
- `watching {code, fen, hist, w, b, names, elo, ranked, tour}`: the current state of the match you are watching
- `smv {o, fen}`: a move in the match you are watching
- `sover {res, why, code}`: the match you are watching has ended
- `spec {n}`: the number of spectators, sent to players and spectators
- `tour {T}`: the tournament state

Brackets are single elimination and seeded by Elo. Empty seats become byes, and a draw goes to the higher seed. Each round starts `--tgap` ms after the previous one ends (default 4000). `GET /live` returns the same rows as the `live` message.

`node --experimental-websocket test-server2.mjs` tests spectating and tournament brackets.

## Tests

`node --experimental-websocket test-server.mjs` starts a throwaway server on a random local port and plays casual, ranked, resign, disconnect and resume games through it. On Node 22 or newer you can drop the flag.

## Online World War (M33)
Messages `wcreate`/`wjoin`/`wstart`/`wend`/`wsync`/`wleave`. 2–4 commanders; the server enforces turn order and stores the shared world. Battles run on each client. Bind to 127.0.0.1 for local play (default).
