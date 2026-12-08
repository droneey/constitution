---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: folder
with: []
tightens: null
---

Every **folder** a **package manager** installs **dependencies** into inside a **dev container** lies in a volume of the container, never on the bind mount that holds the **repository**. Each package of a workspace that has such a **folder** has a volume of its own.

## Why

On the bind mount the container and the machine it runs on share one install, so packages built for one system, such as a native binary for macOS, break the other's, and every file an install or a test run reads crosses the file sharing between the machine and the container, which makes both several times slower than on the machine.

## Examples

```json title="Avoid"
{
  "postCreateCommand": "bun install"
}
```

```json title="Prefer"
{
  "mounts": [
    "target=${containerWorkspaceFolder}/node_modules,type=volume",
    "target=${containerWorkspaceFolder}/apps/shop/node_modules,type=volume"
  ],
  "onCreateCommand": {
    "dependencies": [
      "sudo",
      "chown",
      "vscode:vscode",
      "${containerWorkspaceFolder}/node_modules",
      "${containerWorkspaceFolder}/apps/shop/node_modules"
    ]
  },
  "postCreateCommand": "bun install"
}
```
