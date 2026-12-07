---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: html-document
with: []
tightens: null
---

Every **HTML document** is served with a **Permissions** Policy that allows each powerful feature only to the **origins** that use it. Its `Permissions-Policy` header names each such feature, such as the camera, the microphone, geolocation and payment, so a feature no **origin** uses is allowed to none.

## Why

Without it a script that slips into the page, or a frame it embeds, turns on a sensor or a payment the program never asked for — least privilege.

## Examples

```text title="Avoid"
Content-Type: text/html; charset=utf-8
Cross-Origin-Opener-Policy: same-origin
```

```text title="Prefer"
Content-Type: text/html; charset=utf-8
Cross-Origin-Opener-Policy: same-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(self "https://pay.provider.example")
```
