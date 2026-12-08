---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: tool
with: []
tightens: tool-pinned-exactly-by-the-repository
---

Every **tool** outside the **package manager** is pinned exactly in `mise.toml`, or in the `mise.<env>.toml` beside it of a config environment that alone runs the **tool**, such as `mise.dev-container.toml`. Such **tools** include the runtime, the **package manager** itself and other **languages**' **linters**. Every **shared-configuration distribution** is such a **tool** of `mise.toml`, pinned exactly like the **tools** it configures.

## Why

A tool installed another way runs in another version on each machine and in CI, so the check passes on one and fails on another, and configuration fetched another way arrives unpinned and unverified, differs between languages, and is updated by hand while the tools around it are bumped.

## Examples

```toml title="Avoid"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[tools]
bun = "latest"
python = "3.14"

[hooks]
postinstall = "curl -sL https://github.com/shop/presets/releases/latest/download/presets.tar.gz | tar -xz -C .presets"
```

```toml title="Prefer"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[tools]
bun = "1.4.4"
python = "3.14.8"
shellcheck = "0.11.0"

[tools."github:shop/presets"]
version = "3.2.0"
asset_pattern = "presets-3.2.0.tar.gz"
strip_components = 0
postinstall = 'ln -sfn "$MISE_TOOL_INSTALL_PATH" .presets'
```
