---
level: should
fact-type: run-reports-knowledge
about: {role: run, concept: run}
with: []
tightens: null
---

Every result a **run** prints is printed whole, never in pieces: one **value** once, at the **run**'s end, and each item of a **sequence** whole, as it arrives.

## Why

A result printed in pieces is read half done by a person or by the next program in a pipe.

## Examples

```ts title="Avoid"
stdout.write(`${order.number}\t`);
const total = await pricing.quoteTotal(order, context);
stdout.write(`${Money.format(total)}\n`); // half a line waits on the call
```

```ts title="Prefer"
const total = await pricing.quoteTotal(order, context);
stdout.write(`${order.number}\t${Money.format(total)}\n`);
```
