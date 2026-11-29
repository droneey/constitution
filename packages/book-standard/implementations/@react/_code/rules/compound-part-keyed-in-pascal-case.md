---
level: must
fact-type: name-written-in-case
about: {role: name, concept: member-name}
with: []
tightens: name-cased-by-the-typescript-conventions
---

Every **member name** that attaches a **compound's part** to its root, in the root's typed `Object.assign`, is written in PascalCase. No other key, but a part's key in the root's **type**, has a **member name** written in PascalCase. Exempt: a **member name** a **contract** imposes.

## Why

The key names the component the part is, so a camelCase key reads as a value at `Root.part`, and a PascalCase key that is no part reads as a component a reader looks for in vain; the typed `Object.assign` gives the root's type its parts, and it is where the lint plugin tells a part's key from any other.

## Examples

```tsx title="Avoid"
export const OrderCard = Object.assign(OrderCardRoot, {
  header: OrderCardHeader,
  total: OrderCardTotal,
});
```

```tsx title="Prefer"
export const OrderCard: typeof OrderCardRoot & {
  Header: typeof OrderCardHeader;
  Total: typeof OrderCardTotal;
} = Object.assign(OrderCardRoot, { Header: OrderCardHeader, Total: OrderCardTotal });
```

```tsx title="Avoid"
const orderCardLabels = {
  Header: t`Order`,
  Total: t`Total`,
};
```

```tsx title="Prefer"
const orderCardLabels = {
  header: t`Order`,
  total: t`Total`,
};
```
