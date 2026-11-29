---
level: must
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: file}
with: []
tightens: null
---

No Compose **file** has a `version` field.

## Why

Compose ignores the field and warns on every run, and a reader takes it for a schema version that no longer exists.

It builds on `deprecated-form-never-used`.

## Examples

```yaml title="Avoid"
version: '3.8'
services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    read_only: true
```

```yaml title="Prefer"
name: shop
services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    read_only: true
```
