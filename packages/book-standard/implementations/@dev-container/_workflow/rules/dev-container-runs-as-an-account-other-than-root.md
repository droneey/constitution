---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: dev-container
with: []
tightens: null
---

Every **dev container** runs its container with an ordinary account's rights over **files**. It runs as an account other than root, under a umask that lets only a new **file**'s owner write it.

## Why

A check run with other rights over files than the machines and CI have reports something else: root reads a file whose mode forbids it, so a spec that expects the refusal fails, and a umask that lets others write, such as the `0000` some container engines give a command run in a container or the `0002` a Debian image's sign-in gives an SSH session, makes every new file writable by more than its owner, so a spec of a file's mode passes in the container and fails elsewhere.

## Examples

```json title="Avoid"
{
  "image": "debian:trixie-20261123",
  "remoteUser": "root"
}
```

```json title="Prefer"
{
  "image": "debian:trixie-20261123",
  "features": {
    "ghcr.io/devcontainers/features/common-utils:2.7.2": {
      "username": "dev"
    }
  },
  "remoteUser": "dev"
}
```
