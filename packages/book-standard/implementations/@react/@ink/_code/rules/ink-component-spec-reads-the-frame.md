---
level: should
fact-type: test-code-proves-artefact
about: {role: test-code, concept: spec}
with: []
tightens: null
---

Every Ink **component**'s **spec** reads the frame a **person** sees: it renders the **component** with the `render` of `ink-testing-library`, presses keys by **writing** to its `stdin`, and asserts the **text** of `lastFrame()` with the **colour** stripped.

## Why

A spec that asserts anything but the frame passes while the person at the terminal sees something else, and one that asserts colour fails on another terminal or under `NO_COLOR` though no text a person reads changed.

It builds on `component-spec-proves-its-interaction`.

## Examples

```tsx title="Avoid"
test('should check gift wrap when space is pressed', () => {
  // Arrange
  const onChange = createSpy();

  // Act
  GiftWrapCheck({ isChecked: false, onChange });

  // Assert
  expect(onChange.calls).toEqual([]);
});
```

```tsx title="Prefer"
test('should check gift wrap when space is pressed', () => {
  // Arrange
  const { stdin, lastFrame } = render(<GiftWrapField />);

  // Act
  stdin.write(' ');

  // Assert
  expect(stripVTControlCharacters(lastFrame() ?? '')).toContain('[x] Gift wrap');
});
```
