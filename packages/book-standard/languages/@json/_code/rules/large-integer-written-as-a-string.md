---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: machine-text
with: []
tightens: null
---

In JSON that is **machine text**, every integer that can exceed 2^53 − 1 is a **string**. Such integers include a 64-bit **identifier** and a count of bytes. Exempt: a form an **outside format** or protocol fixes.

## Why

Many parsers read a JSON number as a double and round a larger integer in silence, so an identifier arrives as another one — RFC 8259.

## Examples

```json title="Avoid"
{
  "orderId": 1853020494813093889,
  "lineCount": 3
}
```

```json title="Prefer"
{
  "orderId": "1853020494813093889",
  "lineCount": 3
}
```
