---
level: should
fact-type: occurrence-has-quality
about: {role: occurrence, concept: run}
with: []
tightens: null
---

When the reader of its **standard output** closes it early, every **run** stops with no stack trace.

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
