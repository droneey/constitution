---
level: must
fact-type: code-calls-code
about: {role: caller, concept: code}
with: []
tightens: null
---

No **code** memoises a **value**, a **function** or a **component** by hand: it writes no `useMemo`, `useCallback` or `memo`. Exempt: a `useMemo`, `useCallback` or `memo` **call** that memoises a **value** whose identity a **React effect** or a **library** the Compiler skips depends on, or that profiler **evidence** asks for, each stated in its **suppression**.

## Why

Memoisation written by hand fills components with dependency lists that go stale unseen, memoising what is unsafe and missing what matters, while the Compiler memoises only what is safe to memoise.

## Examples

```tsx title="Avoid"
export const CartLines = ({ lines, onRemove }: CartLinesProps): ReactElement => {
  const total = useMemo(() => sumLines(lines), [lines]);
  const remove = useCallback((lineId: LineId) => onRemove(lineId), [onRemove]);

  return <LineList lines={lines} total={total} onRemove={remove} />;
};
```

```tsx title="Prefer"
export const CartLines = ({ lines, onRemove }: CartLinesProps): ReactElement => (
  <LineList lines={lines} total={sumLines(lines)} onRemove={onRemove} />
);
```
