# Tests

Mocha and chai.

One question decides where a test goes: does it need something running? No: it is a unit test. Yes: it is an integration test.

| Kind | Folder | What it covers | Needs | Command |
|---|---|---|---|---|
| Unit | `unit/` | one class or function at a time, the HTTP API with mocks for the database and for Auth, what the telemetry records, that the setting names agree across the files that list them, and that the links in the documentation work | nothing | `npm test` |
| Integration | `integration/repository/` | the database side: the migrations, the connection and the queries, against a real MongoDB | Docker running | `npm run test:integration` |
| Integration | `integration/auth/` | the client resolver against the real Auth service | Docker running | `npm run test:integration` |
| Integration | `integration/full/` | the whole service with a real database and a real Auth service | Docker running | `npm run test:integration` |
| Smoke | in [`../.github/workflows/`](../.github/workflows/README.md) | the built image, started and called | GitHub | runs on every pull request |

Inside `unit/` and `integration/`, a folder per part of the service, and `full/` for the whole service. `mocks/` holds the mocks the tests share.

To compile everything without running it, see "Build it first" in [`../README.md`](../README.md).

## Integration tests

`npm run test:integration` starts `test-database` and `test-auth` from [`../compose.yaml`](../compose.yaml) and reads their addresses from `.env.test`. CI does the same. The databases keep nothing, and every test creates its own.

`test-auth` is the newest published Auth image, so a change in Auth that breaks this service shows up here.

To use another MongoDB server, set `TEST_DATABASE_URL`. Its user must be allowed to create and drop databases. A value in your shell wins over `.env.test`. `TEST_AUTH_URL` points the tests at another Auth service in the same way.

## Debugging in VS Code

Choose one in **Run and Debug** and press **F5**. Each installs the packages and compiles first, and there is no time limit while you stop at breakpoints.

| Configuration | Runs | Starts what the tests need |
|---|---|---|
| Debug Unit Tests | `unit/` | no |
| Debug Integration Tests | `integration/` | yes |
| Debug All Tests | both | yes |
| Debug Current Test File | the test file that is open | yes |

To run a single test, change its `it(` to `it.only(` while you work.

Some Auth tests check a time limit of their own, set in `unit/auth/consts.ts`. Raise it for a moment if you stop inside one.

## Rules for this folder

- A test never depends on what another test left behind.
