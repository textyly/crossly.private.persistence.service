# Deployment

Kubernetes manifests, built with kustomize. They name no cluster, domain or secret value, so anyone can use them.

| File | What it is |
|---|---|
| `kustomization.yaml` | lists the manifests, sets the namespace and the image, and turns `config.env` into a ConfigMap |
| `deployment.yaml` | the service and its health checks |
| `service.yaml` | its address inside the cluster |
| `ingress.yaml` | routes `/api/v1/patterns` from outside, on the host `crossly.localhost` |
| `config.env` | the production settings that are not secret; the smoke test in CI uses it too |

## What the cluster must provide

- The namespace.
- A MongoDB server for this service, with a user that has the `readWrite` role on its database.
- The Auth service, at the address in `config.env`.
- A Secret named `crossly-patterns` with the key `DATABASE_URL`:

```
kubectl -n crossly create secret generic crossly-patterns --from-literal=DATABASE_URL=mongodb://USER:PASSWORD@HOST:27017/DATABASE
```

- Kubernetes 1.30 or newer.

## Telemetry

The service can send traces, metrics and logs with [OpenTelemetry](../src/telemetry/README.md). It is **off** until you turn it on, so you need nothing for it.

**If you have an OpenTelemetry collector, change two settings:**

| Setting | Value |
|---|---|
| `OTEL_SDK_DISABLED` | `false` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | your collector's address for OTLP over **HTTP**, usually port 4318 |

You do not need to edit this folder. Patch the ConfigMap from your own `kustomization.yaml`:

```yaml
resources:
  - https://github.com/textyly/crossly.private.persistence.service//deploy?ref=main

patches:
  - target:
      kind: ConfigMap
      name: crossly-patterns
    patch: |-
      - op: replace
        path: /data/OTEL_SDK_DISABLED
        value: "false"
      - op: add
        path: /data/OTEL_EXPORTER_OTLP_ENDPOINT
        value: http://otel-collector.monitoring:4318
```

With Flux, put the same `patches` into your `Kustomization`.

Two things your cluster may also need:

- If it restricts outgoing traffic, allow this service to reach the collector.
- If the collector asks for a key, add `OTEL_EXPORTER_OTLP_HEADERS` to the Secret `crossly-patterns`, never to the ConfigMap.

Without Kubernetes, pass the same settings to the container, after the ones from `config.env`:

```
docker run --env-file deploy/config.env -e OTEL_SDK_DISABLED=false -e OTEL_EXPORTER_OTLP_ENDPOINT=http://HOST:4318 ...
```

When the collector cannot be reached, the service keeps working, and each failed send is logged as an error.

## How it gets deployed

On every merge to `main`, CI publishes this folder next to the image, as `ghcr.io/textyly/crossly-patterns-manifests:main`, with the image tag of that merge. A cluster follows that artifact.

To apply it by hand:

```
kubectl apply -k deploy
```

In the repository the image tag is `main`, the newest merge. CI writes the exact tag of each merge into what it publishes. To use another host name, patch the Ingress.

## Rules for this folder

- Never add a secret value, or the name of a real cluster or domain.
- A new setting that is not secret goes into `config.env`; see [`../CONTRIBUTING.md`](../CONTRIBUTING.md).
- On a change to `config.env` the ConfigMap gets a new name, so the instances restart by themselves. A changed Secret needs a restart.
- `deployment.yaml` allows an instance far more memory than it uses at rest: a large pattern is unpacked in memory, and several may arrive at once.
- The short pause before shutdown in `deployment.yaml` lets an instance keep answering while traffic is moved away from it.
