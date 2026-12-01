---
level: should
fact-type: function-changes-runtime-entity
about:
  role: function
  concept: function
with: []
tightens: null
---

Every **function** either answers a question or changes something, never both: one that changes anything returns nothing but its **failure**, and one that answers changes nothing. Every **function** does one thing, at one level of abstraction: it calls steps named for what they do, or does one step itself. Exempt: from the first sentence, a primitive whose one atomic step changes and reports, such as a compare-and-set or a take from a queue, and a **call** to an **outside system** that reports the **identifier** it minted.

## Why

A question that changes something cannot be asked twice safely, and a function that changes something and returns an answer hands its caller a reason to call it for the answer — command–query separation.

## Examples

```pseudo title="Avoid"
function getCart(session, clock)
  session.lastSeenAt = clock.readTime()

  return session.cart
```

```pseudo title="Prefer"
function getCart(session)
  return session.cart

function markSeen(session, clock)
  session.lastSeenAt = clock.readTime()
```
