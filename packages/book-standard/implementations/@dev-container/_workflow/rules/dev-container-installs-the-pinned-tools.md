---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: tool
with: []
tightens: tool-pinned-exactly-by-the-repository
---

Every **tool** a **dev container** installs takes the version the **repository** already pins for it. The **dev container** installs it through the installer that reads that pin, never at a version of its own, such as the runtime its image or one of its features brings. Exempt: Docker's client and its CLI plugins, such as Compose and Buildx, that the feature which reaches the machine's Docker socket installs.

## Why

A dev container that sets its own versions runs other tools than the machines and CI that read the repository's pins: the check passes in one and fails in the other, and a bump of a pin never reaches the container.

## Examples

```json title="Avoid"
{
  "image": "mcr.microsoft.com/devcontainers/javascript-node:24",
  "features": {
    "ghcr.io/devcontainers/features/python:1": {
      "version": "latest"
    }
  },
  "postCreateCommand": "npm install --global bun"
}
```

```json title="Prefer"
{
  "image": "debian:trixie-20261123",
  "features": {
    "ghcr.io/devcontainers-extra/features/mise:1.0.0": {
      "version": "2026.12.5"
    }
  },
  "postCreateCommand": "mise install"
}
```
