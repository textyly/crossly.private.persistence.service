# crossly.private.persistence.service

Keeps each Crossly client's cross-stitch patterns, and serves them over HTTP. It is one of the Crossly services.

It keeps them in MongoDB. It does not sign users in: it asks the Crossly Auth service who a request belongs to. The routes are in [`src/controllers/`](src/controllers/README.md).

## Run

You need Node, Docker and, for F5, VS Code.

```
npm start
```

or press F5 in VS Code. Both do the same:

- create `.env` from `.env.example` when it is missing
- start what the service needs from `compose.yaml`: its database on port 25003, and the Auth service on port 5001
- install, compile and run the service on port 5003

`http://localhost:5003/health` answers when the service is up. To save and read patterns, see [`src/controllers/`](src/controllers/README.md).

The other Crossly services also start an Auth service on port 5001, so run one of them at a time, or stop theirs first with `docker compose stop auth`.

## Deploy

The container image comes from the [`Dockerfile`](Dockerfile), and the Kubernetes manifests are in [`deploy/`](deploy/README.md).

## Test

```
npm test
npm run test:integration
```

The unit tests need nothing running. The integration tests start a throwaway database and Auth service from `compose.yaml`, and read their addresses from `.env.test`.

What is still to be done is in [PLAN.md](PLAN.md).

## License

Apache-2.0, see [LICENSE](LICENSE).
