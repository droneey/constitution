---
level: must
fact-type: value-derived-from-value
about: {role: origin, concept: access-identifier}
with: []
tightens: null
---

Every **access identifier** in **outside input** is normalised to one form: the one its standard defines, as PRECIS does a **user** name's and IDNA a domain name's, else its Unicode NFKC form with its case folded, lower-cased where the language offers no full case fold, and then brought to NFKC again. An email address is folded whole, though its standard leaves the case of its local part to the mail server.

## Why

Two spellings of one identifier (another case, another Unicode form, a trailing dot) pass a check made on one and reach what the other guards, and a case fold can undo the normal form made before it, so two spellings folded last can still differ — RFC 8265, the Unicode Standard, section 3.13, and Unicode Standard Annex #15.

## Examples

```pseudo title="Avoid"
function normaliseEmail(text)
  return trim(text)
```

```pseudo title="Prefer"
function normaliseEmail(text)
  return nfkc(caseFold(nfkc(text)))
```
