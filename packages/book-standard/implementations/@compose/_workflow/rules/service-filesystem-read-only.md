---
level: must
fact-type: program-holds-capability
about: {role: program, concept: program}
with: []
tightens: null
---

Every **service** runs its **program** on a read-only file system, `read_only: true`, writing only to its volumes and its `tmpfs`.

## Why

A process broken into inside a container whose file system it can write rewrites its own code and leaves its tools behind for the next run — least privilege.

It states for its own case what process-runs-with-only-the-rights-its-job-needs demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```yaml title="Avoid"
services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    volumes:
      - uploads:/app/uploads
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
```

```yaml title="Prefer"
services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    volumes:
      - uploads:/app/uploads
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    read_only: true
    tmpfs:
      - /tmp
```
