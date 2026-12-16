# Plan

What is left to bring this service to the same structure and experience as the preferences service, which is the template. The rules every backend service follows are in the hub's decision record 0008.

Patterns are kept in MongoDB, one document per pattern: the needle paths compressed, next to the other fields.

## Steps

- [x] **1. Code.** The template's structure with MongoDB and migrations, sessions checked with the Auth service, and unit tests. Done when the unit tests pass.
- [x] **2. Local experience.** `compose.yaml` with the latest stable MongoDB and the Auth service, the `setup` and `start` scripts, running and debugging from VS Code, and integration tests. Done when a fresh clone runs with F5.
- [x] **3. Image and manifests.** `Dockerfile`, `.dockerignore` and `deploy/`. Done when the image runs and the manifests render.
- [x] **4. CI.** Tests, image, smoke test, vulnerability scan, manifests, contracts check and publishing. Done when a pull request is checked automatically.
- [x] **5. Documentation.** `README.md`, `CONTRIBUTING.md`, `AGENTS.md` and a `README.md` per folder. Done when a newcomer finds their way from the root to the code.
- [x] **6. GitHub and npm.** `main` protected with the CI checks required, trusted publishing of the contracts, a public image. Done when a merge publishes everything. The package's owner sets the trusted publisher on npmjs.com, and the first publish is started by hand, since no merge triggers it.
- [x] **7. Deployment**, by whoever operates an instance. A database, the secrets and network rules. Done when a pattern can be saved and read through the public address.

## Elsewhere

These need other repositories.

- [ ] The editor saves and lists patterns with this API.
- [ ] A guest's patterns move with them when they sign in to an existing account.

## Later

Limits, which the service does not set yet. The only ones are those of one upload request and of one MongoDB document.

- [ ] A cap on how far an upload may unpack. Until then, one crafted upload, or several very large ones at once, can exhaust the memory and stop an instance.
- [ ] A largest fabric size.
- [ ] A largest number of patterns per client, and the list in pages.
- [ ] Stricter checks of a drawing: points inside the fabric, thread numbers that exist.

Other work.

- [ ] Loading patterns saved by the earlier service.
- [ ] An internal check, "do you know client X?", for the cleanup of unused guests (decision 0007).
