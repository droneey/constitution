---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: html-document}
with: []
tightens: null
---

Every **HTML document** is served with a **CSP** that allows a script only by its nonce, its hash or `strict-dynamic`. `strict-dynamic` passes the trust of the scripts so allowed on to the scripts they load, and no script is allowed by a list of **origins** or by `unsafe-inline`.

## Why

A script that slips into the page despite every check in the code runs in its user's session unless the browser refuses it, and the policy is the last wall that does — defence in depth.

## Examples

```text title="Avoid"
Content-Security-Policy:
  script-src 'self' https://cdn.shop.example 'unsafe-inline';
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
