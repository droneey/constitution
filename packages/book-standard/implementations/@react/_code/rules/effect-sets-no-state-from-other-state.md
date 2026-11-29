---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: state}
with: []
tightens: null
---

No **React effect** sets **state** from other **state**.

## Why

State an effect sets from other state renders twice, races and is one render behind the state it follows.

## Examples

```tsx title="Avoid"
const [lines, setLines] = useState<readonly CartLine[]>([]);
const [total, setTotal] = useState(0);

useEffect(() => {
  setTotal(sumLines(lines));
}, [lines]);
```

```tsx title="Prefer"
const [lines, setLines] = useState<readonly CartLine[]>([]);
const total = sumLines(lines);
```
