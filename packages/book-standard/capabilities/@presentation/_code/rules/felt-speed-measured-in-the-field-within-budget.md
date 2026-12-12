---
level: should
fact-type: artefact-has-measure
about:
  role: artefact
  concept: interface
with: []
tightens: null
---

The **interface**'s felt speed stays within the project's budget,
measured in the field at the 75th percentile of real uses.
It is measured as Core Web Vitals measures the wait for main content,
the answer to input and the stillness of what is shown.
An **overlay** the **person** opens many times a session, such as a menu or a command palette,
opens without an entrance animation.
No **motion** holds back the result of an action.
Every **interaction** shows its first visible response, such as a pressed state,
an opened **overlay** or a busy mark, before the **work** it starts.
No **work** that outlasts a bound the project sets blocks the next input,
and no **work** updates the **screen**'s **state** more than once a frame,
the **events** of a source faster than that folded in batches.
Every **work** a **person** waits on past a bound the project sets shows how far it has come,
as a share done, a current step or a time left, wherever the **program** knows it.
Each of its vitals on a mobile device, its cold start,
its slow and frozen frames and its rate of the system's not-responding reports,
also stays below its app store's threshold where
that store sets one stricter than the project's budget.

## Why

A fast developer's machine hides the slow devices and networks people use,
and a press that shows nothing,
swallows the next input or waits on an animation reads as missed or frozen — Core Web Vitals.

## Examples

```text title="Avoid"
Speed check, before release
  Measured on   the developer's laptop, office network
  Main content  0.9 s
  Input answer  40 ms
```

```text title="Prefer"
Felt speed, field data from real uses, 75th percentile
  Main content     2.1 s    budget 2.5 s
  Input answer     160 ms   budget 200 ms
  Layout shift     0.04     budget 0.1
```
