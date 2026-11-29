---
level: must
fact-type: change-adopts-release
about: {role: release, concept: release}
with: []
tightens: new-release-adopted-after-a-cooldown
---

Every **release** mise resolves waits out `minimum_release_age` under `[settings]` of `mise.toml`, set to the cooldown or longer. Such **releases** include one for `latest` and one for a **dependency** of an `npm:` or `pypi:` **tool**. `minimum_release_age_excludes` holds the exemptions.

## Why

A person who runs `mise use` or `mise upgrade --bump` gets no cooldown from a bot, and mise's built-in 24 hours are shorter than the cooldown; an exact version is held back by no setting, so a bump to one is held to the cooldown by `new-release-adopted-after-a-cooldown` alone.

## Examples

```toml title="Avoid"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[settings]
lockfile = true
```

```toml title="Prefer"
#:schema https://mise.jdx.dev/schema/mise.json
# mise.toml
[settings]
lockfile = true
minimum_release_age = "3d"
```
