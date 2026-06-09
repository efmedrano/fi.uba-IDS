# GameZone — TP IDS FIUBA

Plataforma de juegos web para la materia Introducción al Desarrollo de Software (FIUBA).

## Arquitectura

3 contenedores Docker:
- **frontend**: nginx:1.25-alpine — sirve HTML/CSS/JS estático (CSR), proxy `/api/` → backend
- **backend**: node:20-alpine — API REST con Express, puerto 3000
- **database**: postgres:16-alpine — PostgreSQL con tablas inicializadas en `database/init.sql`

```
frontend/          nginx config + HTML/CSS/JS
backend/           Express API (server.js) + package.json
database/          init.sql (tablas y seed)
docker-compose.yml producción (usa COPY en imagen)
```

## Desarrollo local

Crear `docker-compose.override.yml` (ya está en `.gitignore`):
```yaml
services:
  frontend:
    volumes:
      - ./frontend/html:/usr/share/nginx/html
```

Luego:
```bash
docker compose up -d --build
```

El override monta el HTML en vivo (hot reload). En producción/VPS no existe ese archivo, así que nginx usa los archivos copiados en la imagen.

## Estado actual

### Casino Virtual (`/casino.html`)
- **Ruleta europea** — rueda animada en canvas, paño completo con apuestas, payouts correctos
- Blackjack — placeholder
- Tragamonedas — placeholder

### RPG (`/rpg.html`)
- **Mapa hexagonal** — grilla flat-top con pan/zoom/touch, 6 tipos de terreno, selección de hex
- **Personaje** — ficha con atributos (4d6 drop lowest), modificadores, resumen
- **Combate** — simulador por rondas con barra de HP, log de combate, críticos/pifias

## Repositorio

- Repo principal: `git@github.com:efmedrano/TP-IDS.git`
- Branch de trabajo: `claude/laughing-rubin-h1v9k0`

## Módulos pendientes

- [ ] Blackjack completo (mazo, split, double down)
- [ ] Tragamonedas (símbolos, líneas de pago)
- [ ] Persistencia de balance en backend (actualmente solo en memoria del browser)
- [ ] Autenticación de jugador (registro/login)
