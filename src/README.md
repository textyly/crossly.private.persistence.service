# The service's code

## How a request travels

```
telemetry/        starts first, and records what the rest does
main.ts           reads the settings, connects the database, starts the server and shuts it down
createApp.ts      puts the pieces together into the HTTP application
  auth/           asks the Auth service whose session this is
  controllers/    HTTP: which route does what
  validation/     rejects an upload or a name that is not valid; the rules for a pattern come from the contracts package
  managers/       the decisions, such as what gets stored and what comes back
    compression/  packs and unpacks what travels and what is stored
  repository/     the database queries
errors/           turns an unexpected failure into a clean response
```

The routes and their responses are in [`controllers/`](controllers/README.md).

## Around the request path

| File | What it is for |
|---|---|
| [`config/`](config/README.md) | the settings: what reads them and where they come from |
| [`telemetry/`](telemetry/README.md) | traces, metrics and logs: what is recorded and where it is sent |
| `db/` | the MongoDB database: connects, applies the migrations before the server listens, and runs the queries |

## Rules for this folder

- `createApp` builds the application without starting it or touching a database, so tests can run it with mocks.
- A layer talks to the next one through an interface, declared in its `types.ts`.
- Database queries live only in `repository/`, `db/` and `migrations/`.
- The needle paths of a pattern are stored compressed; the other fields are plain, so that they can be searched.
