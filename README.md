# Microservices Docker Assignment

A containerised Node.js microservices application orchestrated with Docker Compose.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Docker Network                      │
│               (microservices-net)                    │
│                                                     │
│  ┌───────────────┐       ┌─────────────────────┐   │
│  │  user-service │       │  product-service     │   │
│  │   Port 3000   │       │    Port 3001         │   │
│  └───────┬───────┘       └──────────┬──────────┘   │
│          │                          │               │
│          └──────────┬───────────────┘               │
│                     ▼                               │
│           ┌─────────────────┐                       │
│           │ gateway-service │                       │
│           │   Port 3003     │                       │
│           └─────────────────┘                       │
└─────────────────────────────────────────────────────┘
              ▲
         localhost
```

| Service         | Port | Responsibility                         |
|-----------------|------|----------------------------------------|
| user-service    | 3000 | Manages user records                   |
| product-service | 3001 | Manages product catalogue              |
| gateway-service | 3003 | Single entry-point; proxies to others  |

---

## Prerequisites

| Tool           | Minimum Version | Check                   |
|----------------|-----------------|-------------------------|
| Docker         | 20.x            | `docker --version`      |
| Docker Compose | 2.x             | `docker compose version`|

---

## Project Structure

```
submission/
├── user-service/
│   ├── Dockerfile
│   ├── index.js
│   └── package.json
├── product-service/
│   ├── Dockerfile
│   ├── index.js
│   └── package.json
├── gateway-service/
│   ├── Dockerfile
│   ├── index.js
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## Setup & Running

### 1 — Clone / unzip the project

```bash
unzip submission.zip
cd submission
```

### 2 — Build & start all services

```bash
docker compose up --build
```

> Add `-d` to run in detached (background) mode:
> ```bash
> docker compose up --build -d
> ```

Expected output (last few lines):

```
user-service     | User Service running on port 3000
product-service  | Product Service running on port 3001
gateway-service  | Gateway Service running on port 3003
gateway-service  |   → User Service    : http://user-service:3000
gateway-service  |   → Product Service : http://product-service:3001
```

### 3 — Stop services

```bash
docker compose down
```

To also remove built images:

```bash
docker compose down --rmi all
```

---

## Testing Each Service

### User Service (port 3000)

```bash
# Health check
curl http://localhost:3000/health

# List all users
curl http://localhost:3000/users

# Get single user
curl http://localhost:3000/users/1

# Create a user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Dave Brown","email":"dave@example.com"}'
```

### Product Service (port 3001)

```bash
# Health check
curl http://localhost:3001/health

# List all products
curl http://localhost:3001/products

# Filter by category
curl "http://localhost:3001/products?category=Electronics"

# Get single product
curl http://localhost:3001/products/2

# Create a product
curl -X POST http://localhost:3001/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Keyboard","price":79.99,"category":"Electronics","stock":100}'
```

### Gateway Service (port 3003)

```bash
# Aggregated health check (shows status of all upstream services)
curl http://localhost:3003/health

# Proxy — users
curl http://localhost:3003/api/users
curl http://localhost:3003/api/users/1

# Proxy — products
curl http://localhost:3003/api/products
curl "http://localhost:3003/api/products?category=Furniture"
curl http://localhost:3003/api/products/3
```

---

## Useful Docker Commands

```bash
# View running containers
docker compose ps

# Follow logs for a specific service
docker compose logs -f gateway-service

# Open a shell inside a container
docker compose exec user-service sh

# Rebuild a single service after code changes
docker compose up --build user-service
```

---

## Troubleshooting

### Port already in use

```
Error: listen EADDRINUSE :::3000
```

Find and kill the process occupying the port:

```bash
# macOS / Linux
lsof -i :3000
kill -9 <PID>

# Windows (PowerShell)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Gateway cannot reach upstream services

Verify the containers share the same network:

```bash
docker network inspect submission_microservices-net
```

All three containers should appear in the `Containers` section. If not, bring everything down and restart:

```bash
docker compose down
docker compose up --build
```

### Container exits immediately

Check logs for the failing container:

```bash
docker compose logs user-service
```

Common causes:
- Missing `package.json` (ensure you ran `npm install` locally before building, or let Docker do it).
- Syntax error in `index.js` — fix the error and rebuild with `docker compose up --build`.

### `depends_on` / health-check failures

If the gateway starts before the other services are ready, Docker Compose will wait up to 45 s (3 retries × 15 s interval). If the upstream services still fail health checks after that time, inspect their logs:

```bash
docker compose logs product-service
```

### Image build cache issues

Force a clean rebuild:

```bash
docker compose build --no-cache
docker compose up
```

---

## API Reference

### User Service

| Method | Path        | Description         |
|--------|-------------|---------------------|
| GET    | /health     | Health check        |
| GET    | /users      | List all users      |
| GET    | /users/:id  | Get user by ID      |
| POST   | /users      | Create a new user   |

### Product Service

| Method | Path            | Description              |
|--------|-----------------|--------------------------|
| GET    | /health         | Health check             |
| GET    | /products       | List all products        |
| GET    | /products?category=X | Filter by category  |
| GET    | /products/:id   | Get product by ID        |
| POST   | /products       | Create a new product     |

### Gateway Service

| Method | Path                  | Proxies to              |
|--------|-----------------------|-------------------------|
| GET    | /health               | Aggregated health check |
| GET    | /api/users            | user-service            |
| GET    | /api/users/:id        | user-service            |
| GET    | /api/products         | product-service         |
| GET    | /api/products/:id     | product-service         |

---

## Screenshots

> Replace the placeholders below with actual screenshots taken after running `docker compose up --build`.

**Screenshot 1 — All containers running**
```
docker compose ps
```
![All services running](screenshots/docker-compose-ps.png)

**Screenshot 2 — Gateway health check**
```
curl http://localhost:3003/health
```
![Gateway health response](screenshots/gateway-health.png)

**Screenshot 3 — User Service response**
```
curl http://localhost:3000/users
```
![User service response](screenshots/user-service-users.png)

**Screenshot 4 — Product Service response**
```
curl http://localhost:3001/products
```
![Product service response](screenshots/product-service-products.png)
