# CDATTG-WEB-FRONT

Interfaz web de CDATTG (React, TypeScript, Vite).

La dejé en su propio repo. La API, la base y el bot Sofia están en [CDATTG-WEB-BACK](https://github.com/CDATTG-1/CDATTG-WEB-BACK). La pantalla no cambió: Nginx sigue mandando `/api` al servicio `backend`.

## Qué hay aquí

- `cdattg_web_frontend`: aplicación React.
- `docker-compose.yml`: Nginx con el build, unido a la red `cdattg_net`.

## Cómo levantarlo

1. Primero levanta el backend, porque este compose usa la red `cdattg_net`.
2. Copiar la plantilla:

```bash
cp .env.example .env
```

3. Levantar la interfaz:

```bash
docker compose up -d --build
```

Queda en `127.0.0.1:9080`. En local, `make docker-local-up` usa el puerto `9082` y la API por `/api`.

Detalle de Nginx y del build: `README.Docker.md`.
