---
level: should
fact-type: run-reports-knowledge
about: {role: run, concept: run}
with: []
tightens: null
---

Before a step that may take long, every **run** prints on **standard error** what it is doing. Such steps include a **network** **call** and a large read.

## Why

Silence reads as a hang, and a person who sees nothing interrupts a run that was working.

## Examples

```ts title="Avoid"
const orders = await ordersApi.listAll(context); // seconds of silence
```

```ts title="Prefer"
stderr.write("Fetching every order from shop.example...\n");
const orders = await ordersApi.listAll(context);
```
