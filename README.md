# GameZone — TP IDS FIUBA

Plataforma de juegos web desarrollada para la materia Introducción al Desarrollo de Software (FIUBA).

## Requisitos

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

## Cómo correrlo localmente

```bash
git clone git@github.com:efmedrano/TP-IDS.git
cd TP-IDS
docker compose up -d --build
```

Abrí el navegador en [http://localhost](http://localhost).

Para ver los logs:

```bash
docker compose logs -f
```

Para detener los contenedores:

```bash
docker compose down
```

## Estructura

```
frontend/    nginx + HTML/CSS/JS
backend/     API REST con Express (puerto 3000)
database/    PostgreSQL — tablas inicializadas en database/init.sql
```

## Juegos disponibles

- **Casino** — Ruleta europea
- **RPG** — Mapa hexagonal, ficha de personaje, simulador de combate
