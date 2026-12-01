---
level: must
fact-type: rule-tightens-rule
about:
  role: tightening
  concept: rule
with: []
tightens: null
---

Every **rule** that tightens another only adds to it or narrows it. It is about the same subject, or a kind of it, in the same role of the same `fact-type`, binds nowhere the other does not, and is tightened by none of the **rules** it tightens, directly or through others. It never loosens a measure the other sets, such as a limit, a width or a **duration**. It takes a **level** no weaker than the other's.

## Why

A child about another subject, or binding where its parent does not, is a second demand that only borrows its parent's link, so an override of the parent leaves it standing, and a reader who follows the link finds a rule about something else; a child that loosens its parent's measure, or takes a weaker level, as a SHOULD under a MUST, breaks the parent for what it names in every project that holds the child's chapter, where an override would have named the rule and its reason.

## Examples

```text title="Avoid"
languages/@typescript/_code/rules/fetch-given-an-abort-signal.md
  about:
    role: call
    concept: call-across-a-process-boundary
  tightens: error-keeps-its-cause
```

```text title="Prefer"
languages/@typescript/_code/rules/error-passes-its-cause-on.md
  about:
    role: whole
    concept: error
  tightens: error-keeps-its-cause
```

```text title="Avoid"
languages/@python/_code/rules/python-module-within-800-lines.md
  tightens: file-length-bounded
```

```text title="Prefer"
languages/@python/_code/rules/python-line-within-88-columns.md
  tightens: formatters-share-one-width
```
