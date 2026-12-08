---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: dev-container
with: []
tightens: null
---

Every **dev container** keeps each **credential** an account signs in with inside it, the settings of those accounts, and the host key its SSH server proves itself with in named volumes of its own, never in the container's own files.

## Why

A rebuild replaces the container's own files and an anonymous volume with it: every account is signed out and set up again after each rebuild, and a new host key makes SSH refuse the next session as a machine in the middle.

## Examples

```json title="Avoid"
{
  "mounts": [
    {
      "target": "/home/dev/.claude",
      "type": "volume"
    }
  ]
}
```

```json title="Prefer"
{
  "mounts": [
    {
      "source": "${devcontainerId}-claude",
      "target": "/home/dev/.claude",
      "type": "volume"
    }
  ]
}
```
