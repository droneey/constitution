---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: null
---

Every dclint **suppression** is a `# dclint disable-line <rule>` **comment** naming its **lint rule**. It stands on the line it silences or alone on the line above it, never as a `# dclint disable` that covers the **file**.

## Why

A `disable-line` that names no rule silences every rule on its line, and `# dclint disable` silences its rules for every service of the file.

It states for its own case what suppression-silences-one-finding demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```yaml title="Avoid"
# dclint disable
services:
  shop-api:
    build: .
    image: registry.shop.example/shop-api:2.4.0
    pull_policy: build
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    read_only: true
```

```yaml title="Prefer"
services:
  shop-api:
    build: .
    # Why: the build tags the image the release pushes
    image: registry.shop.example/shop-api:2.4.0 # dclint disable-line no-build-and-image
    pull_policy: build
    security_opt: ['no-new-privileges:true']
    cap_drop: [ALL]
    read_only: true
```
