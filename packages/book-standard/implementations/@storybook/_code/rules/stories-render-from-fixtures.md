---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: story}
with: []
tightens: null
---

Every **story** renders from **fixtures** and **fakes**. No **request** leaves a **story**.

## Why

A story that reaches the network breaks when the server does, shows data nobody chose, and breaks or harms the run that executes the stories as tests.

## Examples

```tsx title="Avoid"
export const Filled: StoryObj<typeof OrderCard> = {
  loaders: [async () => ({ order: await (await fetch('/api/orders/1042')).json() })],
  render: (_args, { loaded }) => <OrderCard order={loaded.order} />,
};
```

```tsx title="Prefer"
export const Filled: StoryObj<typeof OrderCard> = {
  args: { order: createOrder({ number: '1042' }) },
};
```
