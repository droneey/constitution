---
level: must
fact-type: value-holds-value
about: {role: whole, concept: csp}
with: []
tightens: null
---

Every **HTML document**'s **CSP** sets `base-uri 'none'`, or `base-uri 'self'` where the **document** holds a `<base>` of its own.

## Why

An injected `<base>` element moves every relative address to another server, so a script the nonce allows loads from there.

## Examples

```text title="Avoid"
Content-Security-Policy:
  script-src 'nonce-{random}' 'strict-dynamic';
  object-src 'none';
  frame-ancestors 'none';
  require-trusted-types-for 'script';
  report-to csp
Reporting-Endpoints: csp="https://shop.example/csp-reports"
```

```text title="Prefer"
Content-Security-Policy:
  script-src 'nonce-{random}' 'strict-dynamic';
  object-src 'none';
  base-uri 'none';
  frame-ancestors 'none';
  require-trusted-types-for 'script';
  report-to csp
Reporting-Endpoints: csp="https://shop.example/csp-reports"
```
