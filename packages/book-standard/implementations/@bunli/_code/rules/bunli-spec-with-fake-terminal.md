---
level: should
fact-type: spec-proves-boundary
about: {role: spec, concept: spec}
with: []
tightens: program-tested-through-its-command-line
---

Every **subcommand**'s **spec** runs the **program** on an argument list, with its terminal and **prompt** session replaced. It builds the **program** by `createCLI` with the **prompt** session and the terminal's **information** injected through its runtime dependencies, or, for a **subcommand** that asks nothing, by `createTestCLI` of `@bunli/test`, which captures the **output** and the **exit**.

## Why

A spec that calls the handler alone misses the parsing, the output and the exit a user meets, and one run on the real terminal writes to the runner's streams, where no case reads what the user would see.

## Examples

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
