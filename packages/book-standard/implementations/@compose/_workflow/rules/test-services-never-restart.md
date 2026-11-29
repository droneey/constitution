---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: service}
with: []
tightens: null
---

Every **service** that runs tests or a one-off job in CI sets `restart: 'no'`.

## Why

A failing test service that restarts hides its failure and keeps the run from ending.

It builds on `flaky-case-never-hidden-by-a-retry`.

## Examples

```yaml title="Avoid"
services:
  integration-specs:
    image: registry.shop.example/shop-api-specs:2.4.0@sha256:7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c
    restart: on-failure
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    read_only: true
```

```yaml title="Prefer"
services:
  integration-specs:
    image: registry.shop.example/shop-api-specs:2.4.0@sha256:7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c
    restart: 'no'
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    read_only: true
```
