---
level: should
fact-type: code-uses-value
about: {role: code, concept: ink-tree}
with: []
tightens: null
---

Every **Ink tree** lays out its **text** through `<Box>` and `<Text>`, its space, alignment, columns and borders coming from the **props** of `<Box>`, never through spaces in a **string**.

## Why

Ink measures each `<Text>` against the terminal's width and wraps it, so a column padded by hand drifts as soon as a cell's content or the width changes.

## Examples

```tsx title="Avoid"
<Text>
  {`${order.number.padEnd(12)}  ${formatMoney(order.total).padStart(10)}`}
</Text>
```

```tsx title="Prefer"
<Box gap={2}>
  <Box width={12}>
    <Text>{order.number}</Text>
  </Box>
  <Box width={10} justifyContent="flex-end">
    <Text>{formatMoney(order.total)}</Text>
  </Box>
</Box>
```
