---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: design-token
with: []
tightens: null
---

Every **value** that follows the **visual size** of its **text**, such as a line height or a letter spacing, follows that size wherever the **text** is drawn. A **design token** holds a line height as a unitless multiple of that size. It holds a letter spacing as the W3C Design Tokens format allows, in a fixed unit sized for the font size of the composite it is part of, and every **generated file** that styles **text** from it writes that spacing relative to the size, such as in `em`: the spacing divided by the composite's font size.

## Why

A line height or a letter spacing fixed in a unit stays as it was when a theme or the person changes the size, so the lines crowd or gape and the letters cramp or drift apart. The W3C format of 2025.10 holds a dimension only in `px` or `rem`, so the spacing is made relative where it is drawn.

## Examples

```pseudo title="Avoid"
font.leading.snug = "28px"
font.leading.relaxed = "1.75rem"

# generated for the web, from font.inline.xs: size 12px, spacing 0.48px
--font-inline-xs--letter-spacing: 0.03rem
```

```pseudo title="Prefer"
font.leading.snug = 1.25
font.leading.relaxed = 1.6

# generated for the web, from font.inline.xs: size 12px, spacing 0.48px
--font-inline-xs--letter-spacing: 0.04em
```
