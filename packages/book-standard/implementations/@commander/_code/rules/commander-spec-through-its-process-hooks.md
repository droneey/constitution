---
level: should
fact-type: spec-proves-boundary
about: {role: spec, concept: spec}
with: []
tightens: program-tested-through-its-command-line
---

Every **spec** of a **subcommand** runs the **program** with its **output** and its **exit** captured. It builds the **program** from the root with `configureOutput` writing to the **spec**'s buffers and `exitOverride()` on, and runs it with `parseAsync(args, { from: 'user' })`.

## Why

A spec without these hooks writes to the process's streams and ends the runner's process on the subcommand's exit, so it reads neither what the user would see nor the code the run ends with.

## Examples

```ts title="Avoid"
test('should refund the order when its id is given', async () => {
  // Arrange
  const program = createProgram(createFakeShopDependencies());
  // Act
  await program.parseAsync(['node', 'shop', 'refund', '--order', 'order-1']);
  // Assert
  expect(process.exitCode).toBe(0);
});
```

```ts title="Prefer"
test('should refund the order when its id is given', async () => {
  // Arrange
  const output = createOutputBuffers();
  const program = createProgram(createFakeShopDependencies())
    .configureOutput(output.writers)
    .exitOverride();
  // Act
  await program.parseAsync(['refund', '--order', 'order-1'], { from: 'user' });
  // Assert
  expect(output.readOut()).toBe('Order order-1 refunded\n');
});
```
