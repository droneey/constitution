---
level: should
fact-type: run-reports-knowledge
about: {role: run, concept: run}
with: []
tightens: null
---

On an interrupt, every **run** says on **standard error** that it is stopping before it cleans up.

## Why

A person presses Ctrl-C to get the terminal back, and a run that goes silent while it cleans up looks hung, so the person presses again and ends the cleanup half done.

## Examples

```ts title="Avoid"
// src/main.ts
const interrupt = new AbortController();

process.once("SIGINT", () => {
  interrupt.abort(); // silent while it cleans up
});
```

```ts title="Prefer"
// src/main.ts
const interrupt = new AbortController();

process.once("SIGINT", () => {
  process.stderr.write("Stopping: cleaning up before exit...\n");
  interrupt.abort();
});
```
