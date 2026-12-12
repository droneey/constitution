---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: download
with: []
tightens: null
---

Every **service**'s `image`, whether or not it is a **download**,
names its **digest** beside its version, as `<image>:x.y.z@sha256:<digest>`.
Exempt: the `image` of a **service** whose `build` makes it and whose `pull_policy` is `build`,
which names the image that build tags.

## Why

A tag can be moved to another image by whoever controls the registry,
and only the digest makes the host refuse an image other than the one reviewed.

It states for its own case what download-checked-against-its-digest demands in general;
that rule stays in the `code` slice, and since the slices of one book are independent,
this rule no longer `tightens` it.

## Examples

```yaml title="Avoid"
services:
  cache:
    image: valkey/valkey:8.0.2
    security_opt:
    - 'no-new-privileges:true'
    cap_drop:
    - ALL
    read_only: true
```

```yaml title="Prefer"
services:
  cache:
    image: valkey/valkey:8.0.2@sha256:0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d
    security_opt:
    - 'no-new-privileges:true'
    cap_drop:
    - ALL
    read_only: true
```
