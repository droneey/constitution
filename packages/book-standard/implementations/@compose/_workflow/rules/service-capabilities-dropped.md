---
level: must
fact-type: program-holds-capability
about: {role: program, concept: program}
with: []
tightens: null
---

Every **service** sets `cap_drop: [ALL]` and adds back with `cap_add` only the **capabilities** its **program** needs.

## Why

A container keeps by default capabilities its job never uses, and a process broken into inside it reaches the kernel's privileged calls through them — least privilege.

It states for its own case what process-runs-with-only-the-rights-its-job-needs demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```yaml title="Avoid"
services:
  shop-proxy:
    image: caddy:2.8.4@sha256:9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b
    security_opt: ['no-new-privileges:true']
    cap_add: [NET_BIND_SERVICE]
    read_only: true
```

```yaml title="Prefer"
services:
  shop-proxy:
    image: caddy:2.8.4@sha256:9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    cap_add: [NET_BIND_SERVICE]
    read_only: true
```
