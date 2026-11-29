---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: tool}
with: []
tightens: tool-pinned-exactly-by-the-repository
---

Every **shared-configuration distribution** is a **tool** of `mise.toml`, pinned exactly like the **tools** it configures.

## Why

Configuration fetched some other way arrives unpinned and unverified, differs between languages, and is updated by hand while the tools around it are bumped.

## Examples

```toml title="Avoid"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[hooks]
postinstall = "curl -sL https://github.com/shop/presets/releases/latest/download/presets.tar.gz | tar -xz -C .presets"
```

```toml title="Prefer"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[tools."github:shop/presets"]
version = "3.2.0"
asset_pattern = "presets-3.2.0.tar.gz"
strip_components = 0
postinstall = 'ln -sfn "$MISE_TOOL_INSTALL_PATH" .presets'
```
