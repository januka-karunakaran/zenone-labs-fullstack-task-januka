# REST API contract
Direct backend paths preserve assessment names; browser uses /api prefix via frontend proxy. JSON requests, cookie authentication, Origin and CSRF requirements in ARCHITECTURE.md.

| Method | Path | Request | Success |
|---|---|---|---|
| POST | /auth/register | name,email,password | 201 safe user (then log in) |
| POST | /auth/login | email,password | 200 safe user + session cookie |
| GET | /auth/me | session | 200 safe user |
| GET | /auth/csrf | session | 200 csrfToken |
| POST | /auth/logout | session + CSRF | 204 |
| GET | /tasks | status,search,page,limit,sort,order | 200 paginated list |
| POST | /tasks | title,description,status,dueDate | 201 task |
| GET | /tasks/stats | session | 200 counts |
| GET | /tasks/:id | UUID | 200 task |
| PUT | /tasks/:id | all editable fields | 200 task |
| PATCH | /tasks/:id/status | status | 200 task |
| DELETE | /tasks/:id | UUID | 204 |
| GET | /admin/users | page,limit | 200 safe metadata (optional) |
| GET | /admin/stats | admin | 200 aggregate counts (optional) |
| GET | /health | none | 200 liveness |
| GET | /health/ready | none | 200 or 503 |
| GET | /docs | none | Swagger UI |

Register request example: {"name":"Demo User","email":"user@example.com","password":"example-long-password"} (illustrative only, not a deployed credential).
Task request: {"title":"Prepare assessment","description":"Review API tests","status":"TO_DO","dueDate":"2026-12-03"}.
Task response: id,title,description,status,dueDate,createdAt,updatedAt (no sensitive user data).
List response: {"items":[],"page":1,"limit":20,"total":0,"totalPages":0}.
Stats: total,toDo,inProgress,completed,overdue,completionPercentage (0 when total=0).
Sort allowlist: dueDate,createdAt,updatedAt,title; order asc/desc; default createdAt desc, ID tie-breaker. Static /tasks/stats declared before parameter route. OpenAPI includes schemas, status codes, cookie/CSRF instructions, examples and error contracts. Do not claim an endpoint exists until implemented and tested.
