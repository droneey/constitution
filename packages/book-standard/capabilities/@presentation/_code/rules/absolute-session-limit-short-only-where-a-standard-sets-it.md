---
level: must
fact-type: value-has-measure
about: {role: value, concept: time-limit}
with: [accounts]
tightens: time-limit-adjustable
---

Every absolute **time limit** of a **session** lasts more than twenty hours. Exempt: a shorter limit a standard the **product** follows requires, such as the re-authentication NIST SP 800-63B-4 asks at AAL3, named with that standard in the accessibility statement as a known gap or as a **claim** of WCAG 2.2.1's essential exception.

## Why

An absolute limit nobody can extend cuts off a person who works slowly, and WCAG 2.2's Timing Adjustable lets it stand past twenty hours but names no session limit as essential, so a shorter one is declared, never assumed — NIST SP 800-63B-4 asks 24 hours at AAL2 and less only at AAL3.

## Examples

```pseudo title="Avoid"
# root/sessions
let sessionPolicy = {
  idleTimeout: 30 minutes,
  absoluteLimit: 8 hours   # cuts off whoever works slowly, and no standard asks it
}
```

```pseudo title="Prefer"
# root/sessions
let sessionPolicy = {
  idleTimeout: 30 minutes,
  absoluteLimit: 24 hours
}
```
