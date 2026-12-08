# Despliegue de la interfaz

Nginx sirve el build de React y reenvía `/api` al servicio `backend` de la red `cdattg_net`. Esa red la crea CDATTG-WEB-BACK. Sin el backend levantado, este compose no arranca.

## Levantar

```bash
cp .env.example .env
docker compose up -d --build
```

`VITE_API_BASE_URL` se hornea en el build. En Docker deja `/api` para usar el proxy. Si apuntas a la URL pública de la API, pon esa URL antes de construir.

La interfaz queda en `127.0.0.1:9080`.

Local:

```bash
make docker-local-up
```

Usa `Dockerfile.dev` y el puerto `9082`.

## Nginx del VPS

Plantilla: `docker/nginx/cdattg.dataguaviare.site.example`.

```bash
sudo cp docker/nginx/cdattg.dataguaviare.site.example /etc/nginx/sites-available/cdattg.dataguaviare.site
sudo ln -sf /etc/nginx/sites-available/cdattg.dataguaviare.site /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d cdattg.dataguaviare.site
```

El sitio de la API está en el repo del backend.

## CI

En push a `main`, Actions corre `npm ci`, `npm test`, `npm run build` y `scripts/deploy-vps.sh`.

Secrets: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PATH`, `DEPLOY_PORT`.

`DEPLOY_PATH` es la carpeta de este repo en el VPS. El backend tiene que estar arriba para que exista `cdattg_net`.
