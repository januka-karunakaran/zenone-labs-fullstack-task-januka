# Performance Notes

- **Indexes**: `tasks(userId, status)`, `tasks(userId, dueDate)`, `tasks(userId, createdAt)`, `sessions(expiresAt)`, `sessions(userId)`.
- **Pagination**: Bounded `limit` (`1..100`, default `20`) with deterministic `[{ [sort]: order }, { id: order }]` ordering.
- **Aggregation**: `GET /tasks/stats` uses `groupBy` and `count` in PostgreSQL without loading rows into Node memory.

## Measured Warm API Benchmark (`GET /tasks?page=1&limit=20`)

- **Environment**: Local Windows Node.js `v24.15.0` → Neon `dev` branch (`aws-ap-southeast-1`, Singapore) over TLS (`-pooler`)
- **Dataset Size**: `50` tasks for isolated benchmark user
- **Concurrency**: `10` concurrent clients, `30` total requests
- **Duration**: `3137 ms`
- **Throughput**: `9.56 req/s`
- **Median (p50) Latency**: `397.8 ms`
- **p95 Latency**: `2294.2 ms` (includes cross-region internet RTT from local machine to Singapore)
- **Max Latency**: `2430.2 ms`
- **Error Rate**: `0` (`0%`)
