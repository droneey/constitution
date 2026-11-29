---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: fact}
with: []
tightens: fact-has-one-source
---

Every **fact** React can derive from **props**, **state** or **React context** is computed during **render**, never kept in **state**.

## Why

A derived copy kept in state renders twice, races and is one render behind the value it copies.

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
