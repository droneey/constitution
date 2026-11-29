---
level: must
fact-type: code-maps-value
about: {role: from, concept: value}
with: []
tightens: null
---

Every **value** a **person** wrote that a **catalogue message** interpolates, such as a name or a title, is isolated for direction. **Text** of the other direction then never reorders the sentence around it.

## Why

A right-to-left name inside a left-to-right sentence otherwise scrambles the words beside it.

## Examples

```pseudo title="Avoid"
# reviews/presentation/bindings/queries/show-review
let byline = translate(messages.reviewedBy, locale, { reviewer: review.authorName })
```

```pseudo title="Prefer"
# reviews/presentation/bindings/queries/show-review
let byline = translate(messages.reviewedBy, locale, { reviewer: isolateDirection(review.authorName) })
```
