---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: sign-in
with: []
tightens: null
---

Every **sign-in** through an **outside provider** uses a `redirect_uri` the provider matches exactly.

## Why

A redirect matched by prefix sends the code to whatever address shares the prefix — RFC 9700.

## Examples

```text title="Avoid"
registered  https://shop.example
asked       https://shop.example.evil.test/cb
matched     yes, by prefix
```

```text title="Prefer"
registered  https://shop.example/auth/callback
asked       https://shop.example.evil.test/cb
matched     no, refused
```
