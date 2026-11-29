---
level: must
fact-type: value-holds-value
about: {role: whole, concept: problem-document}
with: []
tightens: failure-answer-names-its-occurrence
---

Every **problem document** that names its **failure**'s **occurrence** names it in its `instance`.

## Why

An occurrence named in a member of the API's own is found by no client or tool that reads problem documents, so support is quoted nothing it can search for — RFC 9457.

## Examples

```text title="Avoid"
{
  "type": "about:blank",
  "title": "Internal Server Error",
  "status": 500,
  "traceRef": "occ_7f3a9c2e41"
}
```

```text title="Prefer"
{
  "type": "about:blank",
  "title": "Internal Server Error",
  "status": 500,
  "instance": "urn:occurrence:occ_7f3a9c2e41"
}
```
