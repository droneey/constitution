---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: base-image}
with: []
tightens: null
---

Every `FROM` names its **base image**'s full version, `major.minor.patch` where the image has one, never `latest` or a floating major or minor. It holds for a **base image** a build argument gives the `FROM`, by its default or by a **value** the build passes. Exempt: `FROM scratch`, and a `FROM` that names an earlier **build stage**.

## Why

A `FROM` is the first download of every build, so one that a moving tag names builds whatever the tag points at that day, and two builds of one commit ship different images.

It states for its own case what download-pinned-to-its-version demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```dockerfile title="Avoid"
# a floating major: the tag no longer says which release was reviewed
FROM node:22-bookworm-slim@sha256:66abef25028edbf19b3e6fa5d293a19adfdfe6cc2e8fd9ca7392c3f6f0c64615
```

```dockerfile title="Prefer"
FROM node:22.11.0-bookworm-slim@sha256:66abef25028edbf19b3e6fa5d293a19adfdfe6cc2e8fd9ca7392c3f6f0c64615
```
