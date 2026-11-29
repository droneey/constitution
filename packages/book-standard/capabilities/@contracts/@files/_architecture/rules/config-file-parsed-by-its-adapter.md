---
level: must
fact-type: parse-parses-value
about: {role: from, concept: run-config-file}
with: []
tightens: null
---

Every **config file** is parsed in the **adapter** that reads it, which alone holds the **config schema**.

## Why

A config schema held past the adapter ties code that never reads the file to that file's format and to the library it is parsed with, so a change of either reaches that code — ports and adapters.

## Examples

```pseudo title="Avoid"
# features/deploy/application/use-cases/commands/deploy.use-case
function createDeploy({ files })
  return function(input, context)
    let raw = parseYaml(files.read(input.configPath, context))
    let config = deployConfigSchema.parse(raw)
    ...
```

```pseudo title="Prefer"
# features/deploy/infrastructure/config-file/deploy-config.adapter
function createDeployConfigAdapter({ files }): DeployConfigPort
  return {
    read: function(path, context)
      let raw = parseYaml(files.read(path, context))
      return convertToDeployPlan(deployConfigSchema.parse(raw))
  }

# features/deploy/application/use-cases/commands/deploy.use-case
function createDeploy({ deployConfig })
  return function(input, context)
    let plan = deployConfig.read(input.configPath, context)
    ...
```
