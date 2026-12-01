---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: credential
with: []
tightens: null
---

While its **platform** issues short-lived **credentials**, every **credential** is short-lived.

## Why

A credential that lives long stays useful to whoever takes it.

## Examples

```text title="Avoid"
pipeline secret DEPLOY_KEY
  created  2024-03-02
  expires  never
```

```text title="Prefer"
pipeline token, asked of the
cloud by the pipeline's identity
  issued   at each run
  expires  after 15 minutes
```
