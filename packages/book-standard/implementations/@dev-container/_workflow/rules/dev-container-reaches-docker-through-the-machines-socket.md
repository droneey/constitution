---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: dev-container
with: []
tightens: null
---

While the project builds or runs images, its **dev container** reaches Docker through the socket of the machine it runs on, never through a Docker daemon of its own.

## Why

A daemon of its own runs only in a privileged container, keeps a second store of images and layers that each rebuild of the container throws away, and builds images the machine's Docker never sees; a container with no Docker at all cannot build the project's images or start its services.

## Examples

```json title="Avoid"
{
  "features": {
    "ghcr.io/devcontainers/features/docker-in-docker:2": {}
  }
}
```

```json title="Prefer"
{
  "features": {
    "ghcr.io/devcontainers/features/docker-outside-of-docker:1.10.3": {
      "moby": false
    }
  }
}
```
