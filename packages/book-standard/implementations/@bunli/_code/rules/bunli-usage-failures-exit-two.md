---
level: must
fact-type: code-performs-effect
about:
  role: effect
  concept: exit
with: []
tightens: null
---

Every bunli **program** is configured in **code** through `createCLI`, keeping no `bunli.config.*`. It turns bunli's own usage **exit** `1` into `2`.

## Why

Bunli merges a config file it finds and ends usage failures with 1 — bunli.

## Examples

```ts title="Avoid"
// bunli.config.ts
export default defineConfig({
  name: 'shop',
  version: '2.4.0',
  description: 'Manage the shop from the terminal',
});

// src/main.ts
const { cli } = await createShopProgram();

await cli.run();
```

```ts title="Prefer"
// src/root/cli.ts
export const createShopCli = () =>
  createCLI({
    name: 'shop',
    version: '2.4.0',
    description: 'Manage the shop from the terminal',
  });

// src/main.ts
const { cli, lastResort } = await createShopProgram();

process.on('exit', (code) => {
  if (code === ExitCode.Failure && !lastResort.checkHasStarted()) {
    process.exitCode = ExitCode.Usage;
  }
});

await cli.run();
```
