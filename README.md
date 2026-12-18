# Crossly Patterns

Keeps the cross-stitch patterns of each Crossly user, and serves them over HTTP. It is one of the Crossly services.

It keeps them in its own MongoDB database. It does not sign users in: it asks the Crossly Auth service who a request belongs to.

## Build it first

After cloning, open this folder itself in VS Code (not a folder above it) and press **Ctrl+Shift+B**. In a terminal it is:

```
npm run build:all
```

It installs the packages and compiles the service, the contracts and the tests, so type errors show in the **Problems** panel. It needs Node 26, the version CI and the image use, not Docker. If VS Code still underlines imports afterwards, run **Developer: Reload Window**.

## Run it

You also need Docker running.

```
npm start
```

In VS Code, press **F5** instead. F5 runs the configuration selected in the **Run and Debug** panel, so choose "Debug App" there if another one is selected. Breakpoints work in the `.ts` files.

Both do these first, by themselves:

- copy `.env.example` to `.env`, unless you already have a `.env`
- start what the service needs from `compose.yaml`: its database on port 25003, and the Auth service on port 5001
- install the packages and build

`http://localhost:5003/health` answers when the service is up. To save and read patterns, see [`src/controllers/`](src/controllers/README.md).

The other Crossly services also start an Auth service on port 5001, so run one of them at a time, or stop theirs first with `docker compose stop auth`. To run Auth from its own source, stop the one started here the same way.

To stop what was started, run `docker compose stop`. To delete it with its data, run `docker compose down -v`.

## Settings

Everything that can be configured comes from environment variables. Change the values here:

| Values for | Where |
|---|---|
| your machine | `.env`, created from [`.env.example`](.env.example) on the first start |
| production | [`deploy/config.env`](deploy/config.env), plus a Secret for what is private ([`deploy/`](deploy/README.md)) |

Telemetry is switched off until you turn it on: on your machine see [`src/telemetry/`](src/telemetry/README.md), in a cluster see [`deploy/`](deploy/README.md).

CI starts the service with the production values, so it needs no values of its own for a new setting. How settings are read, and every place that supplies them, is in [`src/config/`](src/config/README.md). To add one, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Where to look

| Folder | What is there |
|---|---|
| [`src/`](src/README.md) | the service's code and its API |
| [`tests/`](tests/README.md) | the tests |
| [`migrations/`](migrations/README.md) | how the database is prepared |
| [`contracts/`](contracts/README.md) | the types and the validation rules that clients of the API use |
| [`deploy/`](deploy/README.md) | how it is deployed to Kubernetes |
| [`.github/workflows/`](.github/workflows/README.md) | what CI checks and publishes |

To change something, read [CONTRIBUTING.md](CONTRIBUTING.md). What is still to be done is in [PLAN.md](PLAN.md).

## License

[Apache-2.0](LICENSE)
