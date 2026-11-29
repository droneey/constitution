---
level: must
fact-type: value-holds-value
about: {role: whole, concept: csp}
with: []
tightens: null
---

Every **HTML document**'s **CSP** leaves out `unsafe-eval`.

## Why

`unsafe-eval` lets a string run as script through `eval`, `Function` or a timer given a string, so text an attacker slips into such a call runs in its user's session past every nonce the policy checks.

## Examples

```text title="Avoid"
Content-Security-Policy:
  script-src 'nonce-{random}' 'strict-dynamic' 'unsafe-eval';
  object-src 'none';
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
