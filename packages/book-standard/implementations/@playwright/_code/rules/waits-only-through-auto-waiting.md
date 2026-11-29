---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: end-to-end-spec}
with: []
tightens: test-never-sleeps-a-fixed-time
---

Every **end-to-end spec** waits only through locators and web-first **assertions**. It calls neither `waitForTimeout`, `waitForSelector` nor `waitForNavigation`, and never waits for `networkidle`.

## Why

A fixed wait, a selector or a quiet network guesses when the page is ready, so the case fails on a slow run and wastes time on a fast one, while locators and web-first assertions retry until it is; Playwright marks `waitForNavigation` deprecated as racy and discourages `waitForSelector` and `networkidle` (playwright.dev).

## Examples

```ts title="Avoid"
await page.getByRole('button', { name: 'Place order' }).click();
await page.waitForLoadState('networkidle');
await page.waitForTimeout(500);
```

```ts title="Prefer"
await page.getByRole('button', { name: 'Place order' }).click();
await expect(page.getByRole('status')).toHaveText('Order placed');
```
