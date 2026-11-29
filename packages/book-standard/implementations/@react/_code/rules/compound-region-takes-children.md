---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: region}
with: []
tightens: null
---

Every **region** of a **compound** takes the caller's content as the **children** of its part, never as a **prop** of the **compound's root**.

## Why

A prop per region grows the root's props with each region and moves the caller's content out of the markup it sits in, while a part's children keep it where it renders.

It builds on `component-with-regions-is-a-compound`.

## Examples

```tsx title="Avoid"
<OrderCard
  header={<OrderNumber order={order} />}
  footer={<OrderTotal order={order} />}
/>
```

```tsx title="Prefer"
<OrderCard>
  <OrderCard.Header>
    <OrderNumber order={order} />
  </OrderCard.Header>
  <OrderCard.Footer>
    <OrderTotal order={order} />
  </OrderCard.Footer>
</OrderCard>
```
