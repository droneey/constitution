---
level: must
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: natural-language}
with: []
tightens: null
---

While the **platform** offers a way to declare it, every passage in a **natural language** other than its **screen**'s declares its own. Exempt: what WCAG 2.2 exempts under Language of Parts, such as a proper name, a technical term, a word of indeterminate language or one that has become part of the **screen**'s language.

## Why

A quotation or a phrase in another language read with the screen's rules is spoken past recognition — WCAG 2.2, Language of Parts.

## Examples

```pseudo title="Avoid"
function ReviewCard({ review })
  return Card([
    Rating(review.stars),
    Paragraph(review.text)   # a Ukrainian review read with English rules
  ])
```

```pseudo title="Prefer"
function ReviewCard({ review })
  return Card([
    Rating(review.stars),
    Paragraph({ language: review.language }, review.text)
  ])
```
