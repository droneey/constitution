---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: standard-output
with: []
tightens: shared-resource-has-one-writer
---

Every **run**'s **standard output** carries only its result, and its **diagnostics**, progress,
**prompts** and **failures** go to **standard error**.
A stream is styled by default only while it is an **interactive stream**,
and an explicit request for **colour**
that no higher request turns off turns **colour** on whatever the stream.
The requests rank `--no-color` first, then `--color`, then a non-empty `NO_COLOR`,
then a non-empty `FORCE_COLOR`,
which asks against **colour** where it is `0` or `false` and for it otherwise.

## Why

A diagnostic or an escape code on standard output corrupts what the next program reads,
a log cannot get colour unless it can ask,
and a `FORCE_COLOR` of `0` read as a request does the opposite of what its user asked —
clig.dev and the NO_COLOR and FORCE_COLOR conventions.

## Examples

```ts title="Avoid"
stdout.write("Exporting paid orders...\n"); // lands in orders.csv
stdout.write(csv);
```

```ts title="Prefer"
stderr.write("Exporting paid orders...\n");
stdout.write(csv);
```
