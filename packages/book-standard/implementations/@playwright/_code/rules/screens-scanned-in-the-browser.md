---
level: must
fact-type: case-exercises-value
about:
  role: value
  concept: interface-state
with: []
tightens: rendered-state-scanned-for-accessibility-once
---

Each **interface state** of a **screen** the **end-to-end specs** reach that no narrower **spec**
or **story** renders is scanned once in the browser.
The **specs** scan it with `@axe-core/playwright` through one shared **fixture**,
on the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa`,
and each scan passes with no violation.

## Why

A state no narrower spec or story renders is scanned nowhere else,
so without this scan its violations ship, and without `wcag22aa` the target size is never checked.

## Examples

```ts title="Avoid"
test('should show the receipt when the order is placed', async ({ page }) => {
  // Act
  await page.getByRole('button', { name: 'Place order' }).click();

  // Assert
  await expect(page.getByRole('heading', { name: 'Thank you' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.length).toBeLessThan(3);
});
```

```ts title="Prefer"
// tests/e2e/fixtures.ts
export const test = base.extend<{ scanPage: () => Promise<void> }>({
  scanPage: async ({ page }, use) => {
    await use(async () => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  },
});
```
