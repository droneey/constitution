---
level: must
fact-type: code-registers-code
about: {role: registered, concept: subcommand}
with: []
tightens: null
---

The root registers every **subcommand** with `cli.command` on the **program** `createCLI` gave it, never through a **folder** `bunli generate` scans by `commands.directory`.

## Why

A subcommand the root did not register is missing from the one list of what the program answers, and one the generator finds by scanning a folder is registered as a side effect of importing its generated file, so the root no longer shows what the program answers.

## Examples

```ts title="Avoid"
// src/root/cli.ts
export const createShopCli = () =>
  createCLI({
    name: 'shop',
    version: '2.4.0',
    description: 'Manage the shop from the terminal',
    commands: { entry: './src/main.ts', directory: './src/commands' },
  });
```

```ts title="Prefer"
// src/root/cli.ts
export const createShopCli = async (dependencies: ShopDependencies) => {
  const cli = await createCLI({
    name: 'shop',
    version: '2.4.0',
    description: 'Manage the shop from the terminal',
  });

  cli.command(createListOrdersCommand(dependencies));
  cli.command(createCancelOrderCommand(dependencies));

  return cli;
};
```
