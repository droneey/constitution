---
level: must
fact-type: test-code-proves-artefact
about: {role: test-code, concept: dom-spec}
with: []
tightens: element-found-by-role-label-or-text
---

No **DOM spec** queries the **document** by a selector. A **spec** calls no `querySelector` or `querySelectorAll` on the container, the **document** or an **element**, and finds an **element** no **person** perceives by its `data-testid`. Exempt: the one **DOM spec** of a selector the **program** configures a **framework** with, which queries through that selector's **constant** under a **suppression** that states why.

## Why

A query of the document finds what its markup holds and breaks when the markup changes and the screen does not, while a `data-testid` is set for the spec alone and stays.

## Examples

```tsx title="Avoid"
// Arrange
const { container } = renderScreen(<CartScreen cartId={cartId} />);

// Act
const total = container.querySelector('.cart-total');

// Assert
expect(total).toHaveTextContent('$42.00');
```

```tsx title="Prefer"
// Arrange
renderScreen(<CartScreen cartId={cartId} />);

// Act
const total = await screen.findByRole('status', { name: 'Total' });

// Assert
expect(total).toHaveTextContent('$42.00');
```
