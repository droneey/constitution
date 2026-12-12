---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: dependency
with: []
tightens: install-scripts-run-only-for-listed-dependencies
---

The root `package.json` always declares `trustedDependencies`.
It names each **dependency** whose install script may run, and is `[]` when none may:
without the field, Bun runs the scripts of its own list of popular **packages**.

## Why

Without the field an install script runs for any package on Bun's list, with the developer's rights,
though nobody chose to let it — least privilege.

## Examples

```json title="Avoid"
{
  "name": "shop",
  "private": true,
  "workspaces": ["apps/*", "packages/*"]
}
```

```json title="Prefer"
{
  "name": "shop",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "trustedDependencies": ["esbuild"]
}
```
