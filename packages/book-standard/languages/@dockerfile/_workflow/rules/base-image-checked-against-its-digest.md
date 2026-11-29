---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: base-image}
with: []
tightens: null
---

Every `FROM` names its **base image**'s **digest** beside its version, as `image:x.y.z@sha256:<digest>`. It holds for a **base image** a build argument gives the `FROM`, by its default or by a **value** the build passes. Exempt: `FROM scratch`, and a `FROM` that names an earlier **build stage**.

## Why

A tag can be moved to another image by whoever controls the registry, and only the digest makes the builder refuse an image other than the one reviewed.

It states for its own case what download-checked-against-its-digest demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```dockerfile title="Avoid"
FROM node:22.11.0-bookworm-slim
```

```dockerfile title="Prefer"
FROM node:22.11.0-bookworm-slim@sha256:66abef25028edbf19b3e6fa5d293a19adfdfe6cc2e8fd9ca7392c3f6f0c64615
```
