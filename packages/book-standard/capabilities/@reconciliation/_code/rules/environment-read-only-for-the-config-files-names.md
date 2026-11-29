---
level: must
fact-type: process-receives-value
about: {role: value, concept: environment-variable}
with: []
tightens: null
---

Every **environment variable** the **program** reads is one the **config file** references or one that describes its **host**, such as one that holds its **user**'s home **folder** or its terminal's type. Exempt: a variable that changes nothing a **reconciliation run** does to the **managed world**, such as one that sets the **program**'s log level.

## Why

A variable read past the config file is an input nobody declared, and the same file then does different things on two machines.

## Examples

```pseudo title="Avoid"
function readConfig(path, environment)
  let config = parseConfig(readFile(path))
  let region = environment.get("SITECTL_REGION") ?? config.region  # not named by the file

  return { ...config, region }
```

```pseudo title="Prefer"
function readConfig(path, environment)
  let config = parseConfig(readFile(path))
  let token = environment.get(config.dnsProvider.tokenVariable)

  return { ...config, dnsProvider: { ...config.dnsProvider, token } }
```
