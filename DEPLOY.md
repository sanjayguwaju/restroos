# Restroos VPS Deployment (`restroos.tecobit.com.np`)

This project builds and pushes two container images to GHCR (`ghcr.io/sanjayguwaju/restroos-backend` and `ghcr.io/sanjayguwaju/restroos-frontend`) via `.github/workflows/deploy.yml` and runs a 4-container stack on the VPS (`restroos-mysql`, `restroos-redis`, `restroos-backend`, `restroos-frontend`). Only `restroos-frontend` joins `tecobit-network`; all backend/DB traffic stays isolated on `restroos-internal`.

## 1. One-Time VPS Setup (`developer@72.60.200.109`)

```bash
sudo mkdir -p /opt/shared/projects/restroos
sudo chown -R developer:developer /opt/shared/projects/restroos
cd /opt/shared/projects/restroos
```

Copy `deploy/docker-compose.yml`, `deploy/.env.example` → `.env` (edit `MYSQL_ROOT_PASSWORD` and `APP_JWT_SECRET`), and `deploy/rollback.sh`, then initialize version tracking:

```bash
chmod 600 .env
chmod +x rollback.sh
touch current_version.txt previous_version.txt
```

Add the Caddy route in `/opt/shared/infrastructure/caddy/Caddyfile` and reload Caddy:

```bash
sudo tee -a /opt/shared/infrastructure/caddy/Caddyfile >/dev/null <<'EOF'

restroos.tecobit.com.np {
    reverse_proxy restroos-frontend:80
}
EOF
docker exec tecobit-caddy caddy reload --config /etc/caddy/Caddyfile
```

## 2. GitHub Repository Secrets (`sanjayguwaju/restroos`)

Add these in **Settings → Secrets and variables → Actions**:
- `VPS_HOST`: `72.60.200.109`
- `VPS_USER`: `developer`
- `VPS_SSH_KEY`: contents of `~/.ssh/gh_deploy` on the VPS
- `GHCR_TOKEN`: *(only needed if the GHCR packages are private)* Classic PAT with `read:packages`

> **Tip:** Both `restroos-backend` and `restroos-frontend` GHCR packages are public. If `docker compose pull` on the VPS ever fails with `denied`, run `docker logout ghcr.io` on the VPS to clear any expired `ghs_` token.

## 3. Live Production URL

- **App & API:** https://restroos.tecobit.com.np
