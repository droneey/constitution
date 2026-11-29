---
level: must
fact-type: code-holds-resource
about: {role: resource, concept: standard-output}
with: []
tightens: standard-stream-has-one-writer-per-kind-of-record
---

Every **run**'s **standard output** carries only its result. Its **diagnostics**, progress, **prompts** and **failures** go to **standard error**.

## Why

A diagnostic on standard output lands in the pipe or the file the next program reads as data and corrupts it, while on standard error it still reaches the person at the terminal.

## Examples

```ts title="Avoid"
stdout.write("Exporting paid orders...\n"); // lands in orders.csv
stdout.write(csv);
```

```ts title="Prefer"
stderr.write("Exporting paid orders...\n");
stdout.write(csv);
```
