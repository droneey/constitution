---
level: must
fact-type: change-adopts-release
about: {role: release, concept: release}
with: []
tightens: new-release-adopted-after-a-cooldown
---

The root's `bunfig.toml`, and nothing else, sets the cooldown for new **releases**. `minimumReleaseAge` under `[install]`, at least three days in seconds (`259200`), sets it, and `minimumReleaseAgeExcludes` holds the **exemptions**, each with any new **dependency** it brings.

## Why

A cooldown held only by the bot that proposes updates leaves every other install open to a release published an hour ago, and a dependency a fix brings is a new release too, which the cooldown holds back unless it is exempted beside the fix. Bun installs the whole workspace into its one lockfile, from the root and from a package alike, so the cooldown is the workspace's, and one written in a package reads as held where nothing documents that the install reads it.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[install]
exact = true
```

```toml title="Avoid"
#:schema https://json.schemastore.org/bunfig.json
# apps/shop-web/bunfig.toml
[install]
minimumReleaseAge = 604800
```

```toml title="Prefer"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[install]
exact = true
minimumReleaseAge = 259200
# Why: 4.2.1 of the payments SDK fixes a vulnerability that is exploited now
minimumReleaseAgeExcludes = ["@shop/payments-sdk"]
```
