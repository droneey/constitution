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

A check run with other rights over files than the machines and CI have reports something else: root reads a file whose mode forbids it, so a spec that expects the refusal fails, and a umask of `0000`, which some container engines give a command run in a container, makes every new file writable by anyone, so a spec of a file's mode passes in the container and fails elsewhere.

## Examples

```json title="Avoid"
{
  "image": "mcr.microsoft.com/devcontainers/base:2.2.7-trixie",
  "remoteUser": "root"
}
```

```json title="Prefer"
{
  "image": "mcr.microsoft.com/devcontainers/base:2.2.7-trixie",
  "remoteUser": "vscode"
}
```
