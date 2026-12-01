---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: address
with: []
tightens: outside-address-followed-only-from-an-allowlist
---

Every redirect target from outside is checked by the **origin** it resolves to, never by its **text**. The URL parser resolves it against the **program**'s **origin**, and such targets include a parameter of the **address** or of a form that names where to go next.

## Why

A target checked by its text passes a check that its resolved origin fails, such as a protocol-relative address, so a sign-in link sends the person, just signed in and trusting the page, to a lookalike site.

## Examples

```ts title="Avoid"
const next = searchParams.get("next") ?? "/";

location.assign(next.startsWith("/") ? next : "/"); // "//shop.example.evil" passes
```

```ts title="Prefer"
const next = new URL(searchParams.get("next") ?? "/", location.origin);

location.assign(next.origin === location.origin ? next.href : "/");
```
