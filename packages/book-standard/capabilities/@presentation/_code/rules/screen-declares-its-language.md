---
level: must
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: screen}
with: []
tightens: null
---

While the **platform** offers a way to declare it, every **screen** declares the **natural language** of its content.

## Why

A screen reader reads text in the language it is told, so a page in Ukrainian read with English rules is noise — WCAG 2.2, Language of Page.

## Examples

```pseudo title="Avoid"
Document({ title: messages.cart.title }, CartView())   # read with the reader's default language
```

```pseudo title="Prefer"
Document({ language: locale.language, title: messages.cart.title }, CartView())
```
