---
level: must
fact-type: test-code-proves-artefact
about: {role: test-code, concept: spec}
with: []
tightens: unscannable-criterion-proven-where-it-renders
---

Every Ink **control**'s **spec** checks what Ink's screen-reader mode reads out: it renders the **control** in screen-reader mode, through `INK_SCREEN_READER=true` under the `render` of `ink-testing-library` or `isScreenReaderEnabled` under Ink's own, and asserts the role, the state and the label of that **output**.

## Why

No accessibility scanner reads a terminal, so a control whose spec skips the screen-reader output reaches a person who cannot see the frame unnamed, and nothing fails.

## Examples

```tsx title="Avoid"
test('should read gift wrap as checked', () => {
  // Arrange
  const { lastFrame } = render(<GiftWrapCheck isChecked />);

  // Act
  const frame = stripVTControlCharacters(lastFrame() ?? '');

  // Assert
  expect(frame).toContain('[x]');
});
```

```tsx title="Prefer"
test('should read gift wrap as checked', () => {
  // Arrange
  const stdout = createFakeStdout();

  // Act
  render(<GiftWrapCheck isChecked />, { stdout, isScreenReaderEnabled: true }).unmount();

  // Assert
  expect(stdout.lastFrame()).toContain('checkbox: (checked) Gift wrap');
});
```
