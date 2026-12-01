---
level: must
fact-type: participant-reads-artefact
about:
  role: artefact
  concept: status-message
with:
- people
tightens: null
---

Wherever the law that binds the **product** asks it, every **person** can see, such as in a **status message**, that their **opt-out preference signal** was honoured.

## Why

A choice the person cannot see honoured is a choice they cannot trust — California's 11 CCR §7025(c)(6).

## Examples

```pseudo title="Avoid"
component PrivacyChoices({ request })
  if request.hasOptOutSignal then
    call consent.optOutOfSale()

  return SaleOptOutToggle()
```

```pseudo title="Prefer"
component PrivacyChoices({ request })
  if request.hasOptOutSignal then
    call consent.optOutOfSale()

    return Notice("Opt-out request honored: your browser's privacy signal stopped the sale of your data.")

  return SaleOptOutToggle()
```
