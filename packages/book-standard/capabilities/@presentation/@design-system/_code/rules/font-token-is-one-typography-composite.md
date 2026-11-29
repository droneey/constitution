---
level: must
fact-type: value-written-in-format
about: {role: value, concept: semantic-token}
with: []
tightens: null
---

Every `font` **semantic token** is one composite of the W3C **Design Tokens** `typography` type. Its `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing` and `lineHeight` each refer to a **primitive token** of `font.family`, `font.size`, `font.weight`, `font.tracking` and `font.leading`.

## Why

A style of text read from several tokens changes in one and not in the others, so a heading takes a new size with its old weight — the W3C Design Tokens format.

## Examples

```pseudo title="Avoid"
font.heading.lg.size = {font.size.700}
font.heading.lg.weight = {font.weight.bold}
font.heading.lg.leading = {font.leading.snug}
```

```pseudo title="Prefer"
font.heading.lg = typography {
  fontFamily: {font.family.sans},
  fontSize: {font.size.700},
  fontWeight: {font.weight.bold},
  letterSpacing: {font.tracking.tight},
  lineHeight: {font.leading.snug}
}
```
