---
level: should
fact-type: code-performs-effect
about: {role: effect, concept: exit}
with: []
tightens: null
---

When the reader of its **standard output** closes it early, every **run** ends by an **exit** with the **exit code** the **program**'s **map of exit codes** gives a closed pipe.

## Why

A pipeline that reads only the first lines is a normal use, and a trace printed for it reads as a failure of the program.

## Examples

```ts title="Avoid"
// src/main.ts
process.exitCode = await runCli(process.argv.slice(2), io); // `| head -1` ends in an EPIPE trace
```

```ts title="Prefer"
// src/main.ts
process.stdout.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code !== "EPIPE") {
    throw error;
  }
  process.exit(ExitCode.ClosedPipe);
});

process.exitCode = await runCli(process.argv.slice(2), io);
```
