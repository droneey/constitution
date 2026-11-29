---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: configuration}
with: []
tightens: null
---

Where its reader publishes a **schema**, every **configuration** written in YAML names it in a **comment** on its first line. The **comment** takes the form its editors read.

## Why

A schema key in the mapping is refused by a reader that knows no such key, so a schema named anywhere else reaches an editor only through that editor's own configuration or a catalog entry that matches the file's name, and in every other editor a misspelt or misplaced key goes unmarked while its tool ignores it in silence.

It builds on `configuration-names-its-schema`.

## Examples

```yaml title="Avoid"
$schema: https://raw.githubusercontent.com/compose-spec/compose-spec/master/schema/compose-spec.json
services:
  orders:
    image: ghcr.io/shop/orders:1.4.2
```

```yaml title="Prefer"
# yaml-language-server: $schema=https://raw.githubusercontent.com/compose-spec/compose-spec/master/schema/compose-spec.json
services:
  orders:
    image: ghcr.io/shop/orders:1.4.2
```
