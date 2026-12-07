---
level: should
fact-type: case-makes-assertion
about:
  role: case
  concept: case
with: []
tightens: null
---

Every **case** pins what a **text** means, never its wording: it reads a message, a report or a rendered **text** by what it means, such as its code, its subject and the **values** it names, and compares that whole. While the **unit** gives the **value** a **text** is rendered from, the **case** reads that meaning from the **value**, never from the rendered **text**. Every **renderer**'s wording and layout are pinned once, by a **case** that compares its whole generated **output**. Exempt: a **case** of **code** whose one job is to render the **value** it is given as **text** or a screen for a **person** to read, or to **write** it in a file **format**, that compares its whole **output** with what it is expected to be.

## Why

A case that pins wording fails on every rewording while the behaviour holds, so one change of text rewrites the specs, and a meaning parsed back out of a rendered text breaks the same way, though the value it was rendered from was there to read. The wording itself is pinned once, at the renderer that produces it, so a rewording rewrites one expected output and no case of meaning.

## Examples

```pseudo title="Avoid"
# Assert
assert failure.message is
  "Order 42 was not found."
```

```pseudo title="Prefer"
# Assert
assert failure is {
  code: "order.not-found",
  orderId: "42",
}
```

```pseudo title="Avoid"
# Assert
assert parseOrderId(failure.message) is "42"
```
