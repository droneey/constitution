---
level: must
fact-type: program-holds-capability
about:
  role: program
  concept: program
with: []
tightens: null
---

Every **service** runs its **program** with only the rights its job needs.
It sets `cap_drop: [ALL]` and adds back with `cap_add` only the **capabilities** its **program**
needs.
It runs its **program** on a read-only file system, `read_only: true`,
writing only to its volumes and its `tmpfs`.
Its `security_opt` includes `no-new-privileges:true` for its **program**.

## Why

A process broken into inside a container does whatever the container lets it:
it reaches the kernel's privileged calls through capabilities its job never uses,
rewrites its own code and leaves its tools behind for the next run on a file system it can write,
and gains rights through a program that raises them, such as one with the set-user-ID bit —
least privilege.

It states for its own case what process-runs-with-only-the-rights-its-job-needs demands in general;
that rule stays in the `code` slice, and since the slices of one book are independent,
this rule no longer `tightens` it.

## Examples

```yaml title="Avoid"
services:
  shop-proxy:
    image: caddy:2.8.4@sha256:9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b
    cap_add:
      - NET_BIND_SERVICE
    volumes:
      - caddy-data:/data
```

```yaml title="Prefer"
services:
  shop-proxy:
    image: caddy:2.8.4@sha256:9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b
    security_opt:
      - no-new-privileges:true
    cap_drop:
      - ALL
    cap_add:
      - NET_BIND_SERVICE
    read_only: true
    volumes:
      - caddy-data:/data
    tmpfs:
      - /tmp
```
