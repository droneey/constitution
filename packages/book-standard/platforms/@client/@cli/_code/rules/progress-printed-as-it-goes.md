---
level: should
fact-type: run-reports-knowledge
about: {role: run, concept: run}
with: []
tightens: null
---

Every **run** prints its progress as it goes, never only at its end.

## Why

A long run that reports only at its end looks hung to the person watching it, who interrupts a run that was working.

## Examples

```ts title="Avoid"
for (const file of files) {
  await importOrders({ file }, context);
}

stderr.write(`Imported ${String(files.length)} files\n`); // silent until the end
```

```ts title="Prefer"
for (const [index, file] of files.entries()) {
  await importOrders({ file }, context);
  stderr.write(`Imported ${file} (${String(index + 1)}/${String(files.length)})\n`);
}
```
