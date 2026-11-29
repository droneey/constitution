---
level: must
fact-type: value-compared-by-value
about: {role: value, concept: access-identifier}
with: []
tightens: null
---

Every **access identifier** in **outside input** is normalised before it is compared, stored or checked against a list.

## Why

Two spellings of one identifier (another case, another Unicode form, a trailing dot) pass a check made on one and reach what the other guards — RFC 8265.

## Examples

```pseudo title="Avoid"
# "Admin@Shop.com" passes
if blockedEmails.has(email)
  throw new BlockedUserError()
```

```pseudo title="Prefer"
let normalisedEmail = normaliseEmail(email)

if blockedEmails.has(normalisedEmail)
  throw new BlockedUserError()
```
