---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: mapping
with: []
tightens: null
---

Every **mapping** under `ports` names the **host**'s network interface it listens on.

## Why

A mapping without a network interface listens on every network interface of the host, reachable from its network.

## Examples

```yaml title="Avoid"
services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    ports:
      - '8080:8080'
    security_opt:
      - 'no-new-privileges:true'
    cap_drop:
      - ALL
    read_only: true
```

```yaml title="Prefer"
services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    ports:
      - '127.0.0.1:8080:8080'
    security_opt:
      - 'no-new-privileges:true'
    cap_drop:
      - ALL
    read_only: true
```
