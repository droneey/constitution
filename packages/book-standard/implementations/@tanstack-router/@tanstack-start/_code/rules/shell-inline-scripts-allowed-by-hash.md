---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: csp
with: []
tightens: null
---

Every **document**'s **CSP**, its `Content-Security-Policy`, allows the shell's inline scripts by their hashes.

## Why

The shell is prerendered once for every request, so it carries no nonce, and a hash is the one allowance of an inline script that a fixed document can hold.

It builds on `document-served-with-a-strict-content-security-policy`.

## Examples

```text title="Avoid"
# public/_headers
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
```

```text title="Prefer"
# public/_headers
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-3q7XYvKx0Pn8JQ0pXlZ9mC1a2hV8m0bA4Fq9eW6tY1s='
```
