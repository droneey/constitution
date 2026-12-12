---
level: must
fact-type: processing-consent-allows-processing
about:
  role: consent
  concept: processing-consent
with: []
tightens: null
---

Every declined **processing consent** changes nothing in the **product** beyond the **processing**
declined.

## Why

Processing consent paid for with a feature is not given freely,
and the GDPR does not count it as given.

## Examples

```text title="Avoid"
Analytics refused.

Wishlist
  Allow analytics to save
  items to your wishlist.
```

```text title="Prefer"
Analytics refused.

Wishlist
  3 items saved
```
