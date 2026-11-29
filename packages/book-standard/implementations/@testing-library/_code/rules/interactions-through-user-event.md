---
level: should
fact-type: occurrence-causes-occurrence
about: {role: consequence, concept: interaction}
with: []
tightens: null
---

Every **interaction** goes through `userEvent`, never `fireEvent`.

## Why

`fireEvent` dispatches one event where a person's action makes a sequence (focus, keys, pointer) so a spec on it passes on a control a person cannot use.

## Examples

```tsx title="Avoid"
test('should add the product when the button is pressed', async () => {
  // Arrange
  const { cart } = renderScreen(<ProductScreen productId={productId} />);

  // Act
  fireEvent.click(await screen.findByRole('button', { name: 'Add to cart' }));

  // Assert
  expect(cart.lines).toEqual([createCartLine()]);
});
```

```tsx title="Prefer"
test('should add the product when the button is pressed', async () => {
  // Arrange
  const user = userEvent.setup();
  const { cart } = renderScreen(<ProductScreen productId={productId} />);

  // Act
  await user.click(await screen.findByRole('button', { name: 'Add to cart' }));

  // Assert
  expect(cart.lines).toEqual([createCartLine()]);
});
```
