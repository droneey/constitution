---
level: must
fact-type: test-code-proves-artefact
about: {role: test-code, concept: end-to-end-spec}
with: []
tightens: element-found-by-role-label-or-text
---

Every **end-to-end spec** finds **elements** as a **user** does. It finds them with `getByRole`, then `getByLabel` and `getByText`, never with `getByTestId`, a CSS or XPath selector, an **element** handle or `$eval`.

## Why

A locator by test id or selector breaks when the markup changes and the user's experience does not, and passes when an element loses the role or the name a user finds it by.

## Examples

```ts title="Avoid"
await page.locator('#checkout-form button.primary').click();
await page.getByTestId('order-number').waitFor();
```

```ts title="Prefer"
await page.getByRole('button', { name: 'Place order' }).click();
await expect(page.getByRole('heading', { name: /Order \d+ placed/ })).toBeVisible();
```
