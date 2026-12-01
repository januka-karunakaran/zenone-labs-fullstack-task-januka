

## Pre-Deployment Local Docker Benchmark (2026-12-01)
- **Runtime Environment**: Local NestJS (`node apps/api/dist/main.js`) on Windows
- **Database Location**: Local Docker PostgreSQL 16 (`localhost:5432/taskflow_test`)
- **Dataset Size**: 50 tasks
- **Concurrency**: 10 concurrent clients
- **Requests**: 30 measured `GET /tasks?limit=20` requests (after 5 warm-up requests)
- **P50 Latency**: `19.8 ms`
- **P95 Latency**: `82.5 ms`
- **Throughput**: `223.99 req/s`
- **Error Rate**: `0%`

> **Environmental Note**: Local Docker PostgreSQL eliminates WAN round-trip latency compared to remote Neon Singapore (`P50: 397.8 ms`, `P95: 2294.2 ms`, `9.56 req/s`), so local numbers reflect application + local DB overhead rather than internet transit.
