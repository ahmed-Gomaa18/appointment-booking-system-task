# Appointment Booking System Task

Full NestJS platform for booking appointments with PostgreSQL, Redis cache-aside, RabbitMQ delayed expiration queue, and a background worker.

## Stack

- NestJS + TypeScript
- TypeORM (PostgreSQL)
- Redis (service cache)
- RabbitMQ 
- Jest 
- Docker Compose (API, PostgreSQL, Redis, RabbitMQ)

## Modules (src/modules)

- `appointments`: REST controller + service for booking lifecycle, conflict checks, and publishing expiration jobs.
- `services`: Catalog CRUD with Redis cache-aside reads.
- `users`: User profile + appointment listings with filtering (upcoming/past).
- `worker`: RabbitMQ consumer that cancels expired `pending_payment` appointments.
- `common/redis` & `common/rabbitmq`: Connection modules shared across features.

## Local Development (Node)

```bash
npm install
npm run start:dev
```

Use the provided `.env` example or rely on defaults that match Docker Compose.

## Docker Compose Workflow

```bash
docker compose up --build
```

Services:

- `nestjs-api`: HTTP API on `localhost:3000` (also hosts the background worker module)
- `postgres`: `localhost:5432`
- `redis`: `localhost:6379`
- `rabbitmq`: `localhost:5672` (management UI `localhost:15672`)

## Database Migrations (TypeORM)

```bash
npm run migration:generate -- src/db/migrations/CreateSomething
npm run migration:run
npm run migration:revert
```

The scripts compile the project first to reuse `dist/db/data-source.js`.

## Testing

```bash
npm test         
```

## Example Requests

Create an appointment:

```bash
curl -X POST http://localhost:3000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "serviceIds": ["f0e9d8c7-b6a5-4321-fedc-ba9876543210"],
    "startTime": "2025-12-01T14:00:00Z"
  }'
```

Confirm appointment (Mocked Payment):

```bash
curl -X POST http://localhost:3000/api/v1/appointments/019a9565-b279-762d-9d80-a0403d8253bd/users/019a9565-b279-762d-9d80-a0403d8253bd/confirm \
  -H "Content-Type: application/json" \
```

List confirmed upcoming appointments:

```bash
curl "http://localhost:3000/api/v1/users/a1b2c3d4-e5f6-7890-1234-567890abcdef/appointments?status=upcoming"
```

## Architecture Notes

- Appointment creation validates user/services, performs cache-aside lookups, and wraps DB writes in a single transaction before publishing a delayed RabbitMQ message (`APPOINTMENT_EXPIRATION_MS`, default 5 min).
- Redis stores service payloads to minimize repeated lookups.
- RabbitMQ delay queue + dead-letter routing wakes the worker when expiration hits; the worker cancels unpaid appointments atomically.
