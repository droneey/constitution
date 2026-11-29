---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: failure-at-the-last-resort-turned-into-what-the-user-sees
---

Every **program** runs by `await program.parseAsync(argv)` inside its one **handler of last resort**. It never runs by `parse`, and every `CommanderError` and every **failure** an action lets escape reach that **handler**.

## Why

`parse` returns before an asynchronous action ends, so its failure is never awaited; with the exits overridden, every failure of a run surfaces from `parseAsync`, so one handler around it ends every run by the same map.

## Examples

```ts title="Avoid"
// src/main.ts
const program = createProgram(createShopDependencies());

program.parse(process.argv);
```

```ts title="Prefer"
// src/main.ts
const program = createProgram(createShopDependencies());

process.exitCode = await runLastResort(() => program.parseAsync(process.argv));
```
