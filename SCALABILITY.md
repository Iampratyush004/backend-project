# Scalability Notes

This document outlines strategies for scaling the Task Manager application to handle increased load and user growth.

## Current Architecture

The application follows a monolithic architecture with clear separation of concerns (controllers, models, middleware, routes). This modular structure is designed to support extraction into microservices when needed.

## Horizontal Scaling

**Stateless Authentication:** JWT-based authentication means no server-side session storage. Any instance can validate a token independently, enabling horizontal scaling behind a load balancer without session affinity.

**Load Balancing:** Deploy multiple server instances behind Nginx or AWS ALB. All instances connect to the same MongoDB cluster. No sticky sessions required.

```
                    ┌── Server Instance 1 ──┐
Client → Nginx LB → ├── Server Instance 2 ──┤ → MongoDB Replica Set
                    └── Server Instance 3 ──┘
```

## Database Scaling

**Replica Sets:** Configure MongoDB with replica sets for read scaling and high availability. Read operations (task listing, user lookups) can be directed to secondary nodes.

**Indexing Strategy:** The current schema includes indexes on:
- `User.email` - Login queries
- `Task.createdBy` - "Get my tasks" queries
- `Task.createdBy + status` - Filtered task queries
- `Task.dueDate` - Sorted queries

**Sharding:** At extreme scale, shard the Tasks collection by `createdBy` field. This ensures all tasks for a given user reside on the same shard, keeping user-scoped queries efficient.

## Caching Strategy

**Redis Layer:**
- Cache frequently accessed data (user profiles, task counts) with TTL-based invalidation
- Use Redis for rate limiting across multiple server instances (replace in-memory `express-rate-limit` with `rate-limit-redis`)
- Cache paginated task lists with cache invalidation on write operations

**Response Caching:**
- Add `ETag` and `Last-Modified` headers for GET endpoints
- Implement conditional requests (304 Not Modified) to reduce bandwidth

## API Versioning

The `/api/v1/` prefix structure allows deploying API v2 alongside v1 with zero downtime:
- Create `routes/v2/` directory with updated handlers
- Mount at `/api/v2` in `app.js`
- Deprecate v1 endpoints gradually
- No changes required to existing v1 code

## Microservices Path

If the monolith outgrows a single codebase, the modular structure supports extraction:

| Service | Responsibility |
|---------|---------------|
| Auth Service | User registration, login, token management |
| Task Service | CRUD operations, task assignment |
| Notification Service | Email/push notifications for due dates |
| API Gateway | Routing, rate limiting, authentication |

Communication via REST or message queue (RabbitMQ/Redis Streams).

## Message Queue

For background operations that don't need synchronous responses:
- **Task due date reminders:** Schedule with BullMQ + Redis
- **Bulk operations:** Process large imports/exports asynchronously
- **Event-driven updates:** Publish task status changes for other services

## Monitoring & Observability

- **Process Manager:** PM2 for clustering, auto-restart, and log management
- **APM:** Prometheus metrics + Grafana dashboards for request latency, error rates, throughput
- **Error Tracking:** Sentry for capturing and alerting on production errors
- **Logging:** Structured JSON logging with Winston, centralized with ELK stack or CloudWatch

## Container Orchestration

For production deployment beyond docker-compose:
- **Kubernetes:** Deploy with Helm charts, horizontal pod autoscaler (HPA) based on CPU/request metrics
- **Health Checks:** The `/health` endpoint enables container orchestrators to detect and replace unhealthy instances
- **Rolling Updates:** Zero-downtime deployments with readiness/liveness probes

## CDN & Static Assets

- Serve the React frontend through a CDN (CloudFront, Cloudflare) for global distribution
- The multi-stage Docker build produces optimized static assets with content hashing for cache busting
