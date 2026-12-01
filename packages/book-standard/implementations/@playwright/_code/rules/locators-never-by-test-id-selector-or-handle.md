---
level: must
fact-type: test-code-proves-artefact
about:
  role: test-code
  concept: end-to-end-spec
with: []
tightens: null
---

Every **end-to-end spec** acts as a **user** does. It finds **elements** with `getByRole`, then `getByLabel` and `getByText`, never a test id, selector, handle or `$eval`, and its **test code** never passes `force: true` to an action.

## Why

Selectors break with markup and pass when a user could not find the element, and a forced action skips the checks a click meets — Playwright best practices.

## Examples

```ts title="Avoid"
await page.locator('#checkout-form button.primary').click({ force: true });
await page.getByTestId('order-number').waitFor();
```

```ts title="Prefer"
await page.getByRole('button', { name: 'Accept cookies' }).click();
await page.getByRole('button', { name: 'Place order' }).click();
await expect(page.getByRole('heading', { name: /Order \d+ placed/ })).toBeVisible();
```
