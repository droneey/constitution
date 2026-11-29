---
level: must
fact-type: name-is-word
about: {role: name, concept: name}
with: [typescript]
tightens: name-never-an-empty-word
---

Every variable of a **typed file** whose **name** is only an empty **word** fails ast-grep's scan. A variable, a **parameter** or a destructured field named only by one of the **empty names**, ${parameter.empty-names}, fails it wherever the **setting** applies; one that holds a **value** whose **shape** the **code** does not know takes a **suppression** that says so.

## Why

A naming rule left to review is broken as soon as nobody reads for it; a list of words is what a lint can hold of the rule, and the suppression is where the code says it knows nothing of the value's shape.

## Examples

```ts title="Avoid"
const data = await orderRepository.find(orderId, context);

return data.total;
```

```ts title="Prefer"
const order = await orderRepository.find(orderId, context);

return order.total;
```
