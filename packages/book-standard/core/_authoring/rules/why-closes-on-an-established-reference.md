---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: rule-why}
with: []
tightens: null
---

Every **rule's Why** that rests on an established principle, pattern or reference closes on it after one **dash**, several joined by "and". A **dash** stands in it only before that closing, and every aside is set off by commas or parentheses.

## Why

A closing found by its dash is the one place a reader looks for the body of practice a rule rests on, so a Why that hides it mid-sentence sends that reader to argue without it, and a dash that opens an aside, or stands in a Why that rests on nothing, is misread as that closing.

## Examples

```md title="Avoid"
## Why

By the law of Demeter, a chain couples the caller to the whole path, so a change anywhere along it breaks the caller.
```

```md title="Prefer"
## Why

A chain couples the caller to the whole path, every unit on it, so a change anywhere along it breaks the caller — the law of Demeter.
```

```md title="Avoid"
## Why

A chain couples the caller to the whole path — every unit on it — so a change anywhere along it breaks the caller.
```

```md title="Prefer"
## Why

A chain couples the caller to the whole path, every unit on it, so a change anywhere along it breaks the caller — the law of Demeter.
```
