---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: html-document
with: []
tightens: null
---

Every **HTML document** is served with a **CSP**
that runs only the scripts it allows by their nonce, their hash or `strict-dynamic`.
`strict-dynamic` passes the trust of the scripts so allowed on to the scripts they load,
and no script is allowed by a list of **origins** or by `unsafe-inline`.
The **CSP** leaves out `unsafe-eval`.
It sets `object-src 'none'`.
It sets `base-uri 'none'`, or `base-uri 'self'` where the **document** holds a `<base>` of its own.
It requires Trusted Types for scripts, by `require-trusted-types-for 'script'`.

## Why

A script that slips into the page despite every check in the code runs in its user's session
unless the browser refuses it,
and the policy is the last wall that does only while it leaves no way around it:
`unsafe-eval` runs a string as script through `eval`, `Function` or a timer given a string,
an injected `<object>` or `<embed>` runs a plugin's code the rule for scripts never sees,
an injected `<base>` moves every relative address
so a script the nonce allows loads from another server,
and without Trusted Types an unchecked string reaches a sink in a library,
or behind a dynamic property, where no review finds it — defence in depth, and Trusted Types.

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
