# crossly.private.persistence.service

Keeps each Crossly client's cross-stitch patterns, and serves them over HTTP. It is one of the Crossly services.

It keeps them in MongoDB. It does not sign users in: it asks the Crossly Auth service who a request belongs to. The routes are in [`src/controllers/`](src/controllers/README.md).

## Test

```
npm install
npm test
```

The unit tests need nothing running.

## Run

It needs a MongoDB server and the Auth service. Copy `.env.example` to `.env`, point it at them, then:

```
npm start
```

What is still to be done, including starting everything with one command, is in [PLAN.md](PLAN.md).

## License

Apache-2.0, see [LICENSE](LICENSE).
