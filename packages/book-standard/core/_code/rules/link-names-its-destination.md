---
level: must
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: link
with: []
tightens: null
---

Every **link**'s **text** says where the **link** leads.
It says so read alone or with the sentence, item or cell that holds it,
never as a bare word such as here or more.
Exempt: a **link** whose **text** is a bare **address**,
where the **address** itself is what the reader needs.

## Why

Readers scan links, and assistive technology lists them out of their sentence,
where a bare word tells nothing — WCAG, Link Purpose (In Context).

## Examples

```text title="Avoid"
Your refund is on its way. To see when it arrives, [click here](/orders/42/refund).
```

```text title="Prefer"
Your refund is on its way. See [when your refund arrives](/orders/42/refund).
```
