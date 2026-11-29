---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: page}
with: [presentation]
tightens: null
---

Every **page**'s Interaction to Next Paint, the time from an **interaction** to the next paint, stays within 200 ms at the 75th percentile of its visits.

## Why

A page that loads fast but answers a press late feels broken, so people press again or leave, and nothing measured at load shows it.

## Examples

```tsx title="Avoid"
const [status, setStatus] = useState(OrderStatus.Open);
const rows = useMemo(() => filterOrders(orders, status), [orders, status]); // the press waits for the filter
```

```tsx title="Prefer"
const [status, setStatus] = useState(OrderStatus.Open);
const shownStatus = useDeferredValue(status);
const rows = useMemo(() => filterOrders(orders, shownStatus), [orders, shownStatus]);
```
