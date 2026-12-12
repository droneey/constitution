---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: copy
with: []
tightens: null
---

All **copy** comes from a **catalogue** of **catalogue messages** in a **format**
that translation **tools** read, never built in **code**.
The **text** a **dependency** the **program** renders words itself comes from the **catalogue** too.
Each sentence is whole in one message, its plural,
ordinal and select variants chosen inside it by the **locale**'s CLDR rules.
Every **value** a **catalogue message** takes is a named **message parameter**,
never a positional one.
The **check** fails on every apostrophe that escapes a **message parameter**,
in every **locale**'s **catalogue**.
Every **value** a **catalogue message** takes whose direction may differ from the message's,
such as a name a **person** wrote or a title, is isolated for direction,
so **text** of the other direction never reorders the sentence around it.
Every **copy** is translated where it is shown, by the **locale** active then,
so a **text** defined ahead of it,
such as an option list or an **enumeration**'s labels at a **module**'s top level,
holds its **catalogue message**, never its translated result.
Every **change** to the **catalogue messages** the **code** uses carries its change to the
**source** **locale**'s **catalogue**, while their **translations** may follow in a later
**change**.
The **check** fails wherever that **catalogue**, extracted from the **code**,
differs from the one committed, and on every missing or misspelt key of a **catalogue message**.
Exempt: an **error**'s **debug text**.

## Why

Text in code cannot be translated or reworded without a code change,
a catalogue no translation tool reads is translated by hand,
and a sentence joined or varied in code carries the source language's grammar into every other —
ICU MessageFormat and CLDR's plural rules.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(input, cancelOrder, context)
  await cancelOrder(input, context)

  showNotice("Order cancelled.")
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(input, cancelOrder, context)
  await cancelOrder(input, context)

  showNotice(translate(messages.orderCancelled, context.locale))
```
