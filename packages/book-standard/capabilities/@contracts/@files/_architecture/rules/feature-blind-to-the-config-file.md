---
level: should
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: feature
with: []
tightens: null
---

Wherever several **features** take a **section of the config file**,
only the **composition module** that splits the parsed **file** sees it whole.
No **feature** reads the **file**,
and every **feature** receives an input built from its own section, in its own **words**.

## Why

A feature that reads the file depends on every other feature's section and on the file's format,
so a change to any of them reaches it.

## Examples

```pseudo title="Avoid"
# features/deploy/application/use-cases/commands/deploy.use-case
function createDeploy({ releaseConfig, servers })
  return function(input, context)
    let config = releaseConfig.read(input.configPath, context)

    for target in config.targets
      call servers.rollOut(target, context)
```

```pseudo title="Prefer"
# composition/release/application/use-cases/commands/release.use-case
import Deploy from "features/deploy"
import Notify from "features/notify"

function createRelease({ releaseConfig, deploy: Deploy, notify: Notify })
  return function(input, context)
    let config = releaseConfig.read(input.configPath, context)

    call deploy(convertToDeployInput(config.targets), context)
    call notify(convertToNotifyInput(config.notifications), context)
```
