---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: configuration}
with: []
tightens: null
---

The **program** keeps no `bunli.config.*`. Its **configuration**, its **name**, version, description and **plugins**, is given to `createCLI` in **code**.

## Why

Bunli merges a `bunli.config.*` it finds in the working folder into the configuration given in code, so a file beside the program changes what it ships as much as what a spec run from another folder builds.

## Examples

```ts title="Avoid"
// bunli.config.ts
export default defineConfig({
  name: 'shop',
  version: '2.4.0',
  description: 'Manage the shop from the terminal',
});
```

```ts title="Prefer"
// src/root/cli.ts
export const createShopCli = () =>
  createCLI({
    name: 'shop',
    version: '2.4.0',
    description: 'Manage the shop from the terminal',
  });
```
