---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: react-effect}
with: []
tightens: null
---

Every **React effect** only synchronises with a system outside React. It never answers an **event**, whose response sits in that **event**'s **handler**.

## Why

An effect that answers an event runs again whenever its dependencies change, so the response repeats or fires where no event took place, while a handler runs once for the event it answers.

## Examples

```tsx title="Avoid"
const [isSubmitted, setIsSubmitted] = useState(false);

useEffect(() => {
  if (isSubmitted) {
    showToast(t`Order placed`);
  }
}, [isSubmitted]);

const onSubmit = (): void => setIsSubmitted(true);
```

```tsx title="Prefer"
const onSubmit = (): void => {
  showToast(t`Order placed`);
};
```
