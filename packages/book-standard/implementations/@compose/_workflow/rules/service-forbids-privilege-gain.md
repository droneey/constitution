---
level: must
fact-type: program-holds-capability
about: {role: program, concept: program}
with: []
tightens: null
---

Every **service**'s `security_opt` includes `no-new-privileges:true` for its **program**.

## Why

A process broken into inside a container can otherwise gain rights through a program that raises them, such as one with the set-user-ID bit — least privilege.

It states for its own case what process-runs-with-only-the-rights-its-job-needs demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```yaml title="Avoid"
services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    cap_drop: [ALL]
    read_only: true
```

```yaml title="Prefer"
services:
  shop-api:
    image: registry.shop.example/shop-api:2.4.0@sha256:6f2b8a1d4c3e5f7091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    read_only: true
```
