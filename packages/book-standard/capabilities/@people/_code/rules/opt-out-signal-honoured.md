---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: opt-out-preference-signal
with: []
tightens: null
---

Wherever the law that binds the **product** requires it,
every user agent's **opt-out preference signal** is honoured as the **person**'s opt-out.
The signal, such as Global Privacy Control,
opts the **person** out of the sale and sharing of their data and of targeted advertising.

## Why

The signal is the person's choice made once for every site, and the laws that make it binding,
California's CCPA among them, fine whoever ignores it.

## Examples

```pseudo title="Avoid"
# presentation/consent/on-visit
function onVisit(request, visitor)
  return getChoices(visitor)  # Sec-GPC: 1 ignored
```

```pseudo title="Prefer"
# presentation/consent/on-visit
function onVisit(request, visitor)
  if request.headers["sec-gpc"] == "1" then
    return checkHasOptedOutOfSaleAndTargeting(getChoices(visitor))

  return getChoices(visitor)
```
