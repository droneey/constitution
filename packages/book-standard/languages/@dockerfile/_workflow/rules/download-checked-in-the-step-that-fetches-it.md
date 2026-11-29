---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: download}
with: []
tightens: null
---

Every **download** of a build is fetched in a `RUN` step that checks it against its **digest**.

## Why

A download checked in a later step, or never, leaves an unchecked file in the image's history, while one `RUN` step shows the version, the digest and the check in one place.

It states for its own case what download-checked-against-its-digest demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```dockerfile title="Avoid"
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
ARG RENDERER_VERSION=2.4.1
ARG RENDERER_SHA256=9f2c4e1b7a3d5f60c8e2a4b6d8f0a1c3e5b7d9f1a3c5e7b9d1f3a5c7e9b1d3f5
RUN curl -fsSLo /tmp/invoice-renderer.tar.gz \
      "https://releases.example.com/invoice-renderer/v${RENDERER_VERSION}/linux-amd64.tar.gz"
# checked a step later: the unchecked file is already in the history
RUN echo "${RENDERER_SHA256}  /tmp/invoice-renderer.tar.gz" | sha256sum --check \
 && tar -xzf /tmp/invoice-renderer.tar.gz -C /usr/local/bin \
 && rm /tmp/invoice-renderer.tar.gz
```

```dockerfile title="Prefer"
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
ARG RENDERER_VERSION=2.4.1
ARG RENDERER_SHA256=9f2c4e1b7a3d5f60c8e2a4b6d8f0a1c3e5b7d9f1a3c5e7b9d1f3a5c7e9b1d3f5
RUN curl -fsSLo /tmp/invoice-renderer.tar.gz \
      "https://releases.example.com/invoice-renderer/v${RENDERER_VERSION}/linux-amd64.tar.gz" \
 && echo "${RENDERER_SHA256}  /tmp/invoice-renderer.tar.gz" | sha256sum --check \
 && tar -xzf /tmp/invoice-renderer.tar.gz -C /usr/local/bin \
 && rm /tmp/invoice-renderer.tar.gz
```
