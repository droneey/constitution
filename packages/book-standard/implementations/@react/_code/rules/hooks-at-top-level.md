---
level: must
fact-type: code-calls-code
about: {role: callee, concept: react-hook}
with: []
tightens: null
---

Every **React hook** is called at the top level of a **component** or a **React hook**, never inside a condition, **loop** or callback.

## Why

React matches hooks by their call order; a hook called conditionally reads another hook's state.

## Examples

```tsx title="Avoid"
export const OrderNotes = ({ order }: OrderNotesProps): ReactElement | null => {
  if (order.notes.length === 0) {
    return null;
  }

  const [isExpanded, setIsExpanded] = useState(false);

  return <NoteList notes={order.notes} isExpanded={isExpanded} onToggle={setIsExpanded} />;
};
```

```tsx title="Prefer"
export const OrderNotes = ({ order }: OrderNotesProps): ReactElement | null => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (order.notes.length === 0) {
    return null;
  }

  return <NoteList notes={order.notes} isExpanded={isExpanded} onToggle={setIsExpanded} />;
};
```
