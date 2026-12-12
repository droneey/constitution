---
level: should
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: run
with: []
tightens: null
---

Every **service** that depends on another starts its **run** only once the other is ready:
`condition: service_healthy` on a **service** that declares a `healthcheck`,
`condition: service_completed_successfully` on a one-off job.

## Why

Compose starts a service once the containers it depends on have started, not once they are ready or,
for a one-off job, done, so a local or test run sends its first steps to a service still starting
and fails for no fault of the code.

## Examples

```yaml title="Avoid"
x-hardened: &hardened
  security_opt:
    - 'no-new-privileges:true'
  cap_drop:
    - ALL
  read_only: true

services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    depends_on:
      - orders-db
    <<: *hardened
  orders-db:
    image: postgres:17.2@sha256:3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f
    user: postgres
    volumes:
      - orders-data:/var/lib/postgresql/data
    healthcheck:
      test:
        - 'CMD'
        - 'pg_isready'
        - '-U'
        - 'orders'
    <<: *hardened
    tmpfs:
      - /tmp
      - /var/run/postgresql
    environment:
      POSTGRES_USER: orders
      POSTGRES_PASSWORD_FILE: /run/secrets/orders-db-password
    secrets:
      - orders-db-password

volumes:
  orders-data:

secrets:
  orders-db-password:
    file: ./secrets/orders-db-password
```

```yaml title="Prefer"
x-hardened: &hardened
  security_opt:
    - 'no-new-privileges:true'
  cap_drop:
    - ALL
  read_only: true

services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    depends_on:
      orders-db:
        condition: service_healthy
    <<: *hardened
  orders-db:
    image: postgres:17.2@sha256:3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f
    user: postgres
    volumes:
      - orders-data:/var/lib/postgresql/data
    healthcheck:
      test:
        - 'CMD'
        - 'pg_isready'
        - '-U'
        - 'orders'
      interval: 2s
      retries: 15
    <<: *hardened
    tmpfs:
      - /tmp
      - /var/run/postgresql
    environment:
      POSTGRES_USER: orders
      POSTGRES_PASSWORD_FILE: /run/secrets/orders-db-password
    secrets:
      - orders-db-password

volumes:
  orders-data:

secrets:
  orders-db-password:
    file: ./secrets/orders-db-password
```
