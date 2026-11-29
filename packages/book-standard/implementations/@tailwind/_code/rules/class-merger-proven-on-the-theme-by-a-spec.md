---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: class-merger}
with: []
tightens: null
---

Every **class merger** has a **spec** in which two **CSS classes** of different groups of the **theme** both survive a merge.

## Why

A namespace the merger was not given shows only when a class goes missing on a screen, which no spec of the screens notices.

## Examples

```ts title="Avoid"
test('should keep the last padding', () => {
  // Act
  const merged = cn('p-2', 'p-4');

  // Assert
  expect(merged).toBe('p-4');
});
```

```ts title="Prefer"
test('should keep the size and the colour of text', () => {
  // Act
  const merged = cn('text-body-md', 'text-on-surface');

  // Assert
  expect(merged).toBe('text-body-md text-on-surface');
});
```
