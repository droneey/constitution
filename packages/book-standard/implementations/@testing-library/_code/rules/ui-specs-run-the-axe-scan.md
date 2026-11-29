---
level: must
fact-type: test-code-proves-artefact
about: {role: test-code, concept: dom-spec}
with: []
tightens: null
---

Every **DOM spec** of a **screen** or a **component** scans with axe each state it renders that no narrower **spec** renders. A **screen** **spec** leaves a state a **story** renders to that **story**'s scan. Axe's landmark rules, such as `region`, run only in **screen** **specs**, never over a lone **component**.

## Why

A state no spec scans ships a violation a simulated document would have caught, found only by a person who cannot use the screen; a scan in each state's spec fails the change that brings it.

It builds on `rendered-state-scanned-for-accessibility-once`.

## Examples

```tsx title="Avoid"
test('should show the coupon failure when the code has expired', async () => {
  // Arrange
  const user = userEvent.setup();
  renderComponent(<CouponField onApply={rejectExpired} />);

  // Act
  await user.type(screen.getByRole('textbox', { name: 'Coupon code' }), 'SPRING{Enter}');

  // Assert
  expect(await screen.findByRole('alert')).toHaveTextContent('This coupon has expired');
});
```

```tsx title="Prefer"
test('should show the coupon failure when the code has expired', async () => {
  // Arrange
  const user = userEvent.setup();
  const { container } = renderComponent(<CouponField onApply={rejectExpired} />);

  // Act
  await user.type(screen.getByRole('textbox', { name: 'Coupon code' }), 'SPRING{Enter}');

  // Assert
  expect(await screen.findByRole('alert')).toHaveTextContent('This coupon has expired');
  expect(await axe(container, { rules: { region: { enabled: false } } })).toHaveNoViolations();
});
```
