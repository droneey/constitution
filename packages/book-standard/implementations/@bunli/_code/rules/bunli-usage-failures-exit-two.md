---
level: must
fact-type: code-performs-effect
about:
  role: effect
  concept: exit
with: []
tightens: null
---

Every bunli **program** is configured in **code** through `createCLI`, keeping no `bunli.config.*`. It turns bunli's own usage **exit** `1` into `2`. Each **subcommand**'s **spec** runs it by `createCLI` with the prompt session and terminal injected, or by `createTestCLI`.

## Why

Bunli merges a config file it finds, ends usage failures with 1, and a spec of the handler alone misses parsing and exit — bunli.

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

```ts title="Avoid"
test('should cancel the order when its id is given', async () => {
  // Arrange
  const dependencies = createFakeOrderDependencies();
  const command = createCancelOrderCommand(dependencies);

  // Act
  await command.handler(createHandlerArgs({ flags: { order: 'order-1' } }));

  // Assert
  expect(dependencies.cancelledOrderIds).toStrictEqual(['order-1']);
});
```

```ts title="Prefer"
test('should cancel the order when its id is given', async () => {
  // Arrange
  const cli = await createTestCLI({
    commands: [createCancelOrderCommand(createFakeOrderDependencies())],
  });

  // Act
  const result = await cli.run(['cancel', '--order', 'order-1']);

  // Assert
  expect([result.exitCode, result.stdout]).toStrictEqual([0, 'Order order-1 cancelled']);
});
```
