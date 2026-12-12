---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: dev-container
with: []
tightens: null
---

Every **dev container** keeps each **credential** an account signs in with inside it
and the settings of those accounts in named volumes of its own, never in the container's own files.

## Why

A rebuild replaces the container's own files and an anonymous volume with it:
every account is signed out and set up again after each rebuild.

## Examples

```json title="Avoid"
{
  "mounts": [
    {
      "target": "/home/dev/.config/gh",
      "type": "volume"
    }
  ]
}
```

```json title="Prefer"
{
  "mounts": [
    {
      "source": "${devcontainerId}-gh",
      "target": "/home/dev/.config/gh",
      "type": "volume"
    }
  ]
}
```
