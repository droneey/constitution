---
level: must
fact-type: value-holds-value
about: {role: whole, concept: csp}
with: []
tightens: null
---

Every **HTML document**'s **CSP** requires Trusted Types for scripts, by `require-trusted-types-for 'script'`.

## Why

Without it an unchecked string reaches a sink in a library, or behind a dynamic property no reader of the code can follow, where no review finds it — Trusted Types.

## Examples

```text title="Avoid"
Content-Security-Policy:
  script-src 'nonce-{random}' 'strict-dynamic';
  object-src 'none';
  base-uri 'none';
  frame-ancestors 'none';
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
