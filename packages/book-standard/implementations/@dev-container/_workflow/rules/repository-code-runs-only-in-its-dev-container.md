---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: code
with: []
tightens: null
---

The **repository**'s **code**,
its **tools** and its **hooks** run only inside its **dev container**,
never on the machine the container runs on.
From the machine, its **files** are only read and edited.

## Why

Code run on the machine runs with the machine's rights: a dependency's install script,
a tool's plugin or a hook a commit starts reads and changes every file
and every credential the machine's account holds,
the keys and sign-ins of every other project among them.
The container is the boundary,
and what runs inside it reaches only the repository and the volumes the container mounts.

## Examples

```bash title="Avoid"
bun install
git commit -m "feat: Refund part of an order"
```

```bash title="Prefer"
devcontainer exec --workspace-folder . bun install
devcontainer exec --workspace-folder . git commit -m "feat: Refund part of an order"
```
