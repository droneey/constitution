---
level: must
fact-type: test-code-proves-artefact
about: {role: test-code, concept: test-code}
with: []
tightens: null
---

No **test code** passes `force: true` to an action.

## Why

A forced action skips the checks a person's click meets (visible, enabled, not covered) so the spec passes on an element nobody can use.

It builds on `rendered-behaviour-proven-on-the-platform`.

## Examples

```ts title="Avoid"
await page.getByRole('button', { name: 'Place order' }).click({ force: true });
```

```ts title="Prefer"
await page.getByRole('button', { name: 'Accept cookies' }).click();
await page.getByRole('button', { name: 'Place order' }).click();
```
