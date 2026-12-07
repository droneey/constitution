---
level: should
fact-type: artefact-reaches-artefact
about:
  role: reached
  concept: code
with: []
tightens: null
---

All dead **code** is deleted: no **file**, **dependency**, export, variable or label is unused, no **parameter** but an **imposed parameter** is unused, **production code** that only **test code** reaches counting as unused, and no statement is unreachable. An unused **imposed parameter** is spelled in its **language**'s form for one left unused, where the **language** has one. Exempt: an export a **package** offers through its **published entries**, and a **type** that names a part of an exported **function**'s **signature**, such as its **parameter object** or its result, though **test code** alone imports it.

## Why

Dead code is read, kept and feared by people who cannot know it does nothing, while the type of a signature's part is the contract a caller writes its value against, and an imposed parameter, which cannot be deleted, tells its reader and the tool that it does nothing on purpose only by its language's form for one left unused.

## Examples

```pseudo title="Avoid"
function computeTotal(order, currency)
  return sumPrices(order.lines)

# nothing calls it any more
function computeGrossTotal(order)
  return order.total + order.tax
```

```pseudo title="Prefer"
function computeTotal(order)
  return sumPrices(order.lines)
```

```pseudo title="Avoid"
server.onError(function (error, request)
  log(error))
```

```pseudo title="Prefer"
server.onError(function (error, _request)
  log(error))
```
