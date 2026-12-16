# Routes

Where each path is mounted is in [`../createApp.ts`](../createApp.ts); the controller only adds what comes after it. The answers are typed in [`../../contracts/`](../../contracts/README.md).

## Patterns: `patternsController.ts`

Every route needs a session from the Auth service, and reaches only the patterns of that client.

| Request | Body | Success | What it does |
|---|---|---|---|
| `GET /api/v1/patterns` | | 200 | ID, name, size and date of each pattern, the newest first |
| `POST /api/v1/patterns` | pattern | 201 | saves a new pattern; answers its ID and address |
| `GET /api/v1/patterns/{id}` | | 200 | the pattern |
| `PUT /api/v1/patterns/{id}` | pattern | 200 | replaces it |
| `PATCH /api/v1/patterns/{id}` | `{ "name": "..." }` | 200 | renames it |
| `DELETE /api/v1/patterns/{id}` | | 204 | removes it |

A pattern travels as gzip-compressed JSON, in both directions.

| Status | When |
|---|---|
| 400 | the upload or the name is not valid |
| 401 | there is no session, or it is not valid |
| 404 | the client has no such pattern |
| 413 | the upload is over 16 MB |
| 503 | the database or the Auth service cannot be used |
| 500 | something unexpected failed |

## Health: `healthController.ts`

These need no session.

| Request | Answers | Used for |
|---|---|---|
| `GET /health` | 200 while the process runs | restarting a stuck process |
| `GET /ready` | 200, or 503 when the database cannot be reached | deciding whether to send traffic |
