---
level: should
fact-type: artefact-has-measure
about:
  role: artefact
  concept: text
with: []
tightens: null
---

Every line of long-form **text** holds at most 80 characters, and at most 40 in Chinese,
Japanese and Korean.
Long-form **text** includes an article and a **page** of help.

## Why

The eye loses its place on the way back from the end of a long line to the start of the next,
so the reader rereads or skips a line — WCAG 2.2, Visual Presentation, a criterion of level AAA.

## Examples

```pseudo title="Avoid"
component HelpArticle({ article })
  return Box(width: Full, RichText(article.body))
```

```pseudo title="Prefer"
# tokens
size.prose.latin: 80 characters
size.prose.cjk: 40 characters

# help/help-article
component HelpArticle({ article })
  return Box(
    width: Full,
    maxLineLength: if article.isInCjk then tokens.size.prose.cjk else tokens.size.prose.latin,
    RichText(article.body)
  )
```
