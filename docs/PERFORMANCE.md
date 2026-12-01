# Performance Notes

- **Indexes**: `tasks(userId, status)`, `tasks(userId, dueDate)`, `tasks(userId, createdAt)`, `sessions(expiresAt)`, `sessions(userId)`.
- **Pagination**: Bounded `limit` (`1..100`, default `20`) with deterministic `[{ [sort]: order }, { id: order }]` ordering.
- **Aggregation**: `GET /tasks/stats` uses `groupBy` and `count` in PostgreSQL without loading rows into Node memory.
- **Benchmarking**: Warm API list p50/p95 benchmark (T19) is pending live production/local benchmark execution.
