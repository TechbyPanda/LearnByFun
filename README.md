# Learn By Fun

## Run Trainer with Docker

Install Docker with a recent Docker Compose v2 or newer that supports Watch and
the watch include option. Start Docker and run this from the repository root.

```sh
docker compose up --build --watch
```

Open http://localhost:3006. If that port is busy, set TRAINER_PORT=3007 in
a local .env file at the repository root and open http://localhost:3007.

The image uses Node.js 24.11.1 and npm 11.6.2. It installs the workspaces
with npm ci using the committed lockfile. No local Node.js install is required.
Watch syncs source edits and rebuilds when package manifests or the lockfile
change. Keep manifests and the lockfile in sync. Local .env files are excluded
from the image.

Press Ctrl+C to stop. Run `docker compose down` to remove the containers
and network. To check versions while running, use a second terminal.

```sh
docker compose exec trainer node --version
docker compose exec trainer npm --version
```
