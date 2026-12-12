---
level: should
fact-type: value-holds-value
about:
  role: whole
  concept: csp
with: []
tightens: null
---

Every **HTML document**'s **CSP** reports its violations to the **program**'s **diagnostics**.
The policy names an endpoint by `report-to` with a `Reporting-Endpoints` header,
and by `report-uri` beside it while a browser the **program** supports lacks `report-to`.

## Why

A policy that only blocks hides both the attack it stopped and the page it broke,
while a report shows each of them — CSP Level 3.

## Examples

```text title="Avoid"
Content-Security-Policy:
  script-src 'nonce-{random}' 'strict-dynamic';
  object-src 'none';
  base-uri 'none';
  frame-ancestors 'none';
  require-trusted-types-for 'script'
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
