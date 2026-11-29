---
level: must
fact-type: value-holds-value
about: {role: whole, concept: csp}
with: []
tightens: null
---

Every **HTML document**'s **CSP** sets `object-src 'none'`.

## Why

An injected `<object>` or `<embed>` runs a plugin's code, which the policy's rule for scripts never sees, in its user's session.

## Examples

```text title="Avoid"
Content-Security-Policy:
  script-src 'nonce-{random}' 'strict-dynamic';
  base-uri 'none';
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
