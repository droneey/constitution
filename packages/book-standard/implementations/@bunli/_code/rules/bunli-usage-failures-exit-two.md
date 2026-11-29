---
level: must
fact-type: code-performs-effect
about: {role: effect, concept: exit}
with: []
tightens: null
---

Every usage **failure** bunli answers exits with the usage code `2`. The **program** turns an **exit** `1` given before any **handler** starts, bunli's **answer** to an unknown **subcommand**, an unknown **flag** or a **flag**'s bad **value**, into `2`, such as by a listener on the **process**'s `exit`.

## Why

Bunli ends its own usage failures with `process.exit(1)`, the code the map gives a failure the user can act on, and offers no hook to change it, so a script reads a mistyped flag as a failure of the run.

It builds on `exit-code-map-keeps-the-conventional-codes`.

## Examples

```ts title="Avoid"
// src/main.ts
const { cli } = await createShopProgram();

await cli.run();
```

```ts title="Prefer"
// src/main.ts
const { cli, lastResort } = await createShopProgram();

process.on('exit', (code) => {
  if (code === ExitCode.Failure && !lastResort.checkHasStarted()) {
    process.exitCode = ExitCode.Usage;
  }
});

await cli.run();
```
