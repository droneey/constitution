---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: html-document
with: []
tightens: null
---

Every **HTML document** is framed only by the **origins** it allows.
Its **CSP** sets `frame-ancestors` to `'none'`
or to the **origins** the **program** allows to frame it.

## Why

A page another site can frame invisibly is clicked through by people who believe they are clicking
that other site — CSP Level 3.

## Examples

```text title="Avoid"
Content-Security-Policy:
  script-src 'nonce-{random}' 'strict-dynamic';
  object-src 'none';
  base-uri 'none';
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
