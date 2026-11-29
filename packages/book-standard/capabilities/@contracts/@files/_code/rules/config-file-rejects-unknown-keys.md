---
level: must
fact-type: parse-parses-value
about: {role: from, concept: run-config-file}
with: []
tightens: null
---

Every **config file** is parsed as a **shape** the **program** owns, though its **user** writes it. A key the **program** does not know fails the read.

## Why

A misspelt key would otherwise be ignored in silence, and the config file would say something the program never reads.

## Examples

```pseudo title="Avoid"
let deployConfigSchema = object {
  region: string,
  replicas: integer,
}

let config = deployConfigSchema.parse(file)
# "replcas: 3" passes, and replicas stays at its default
```

```pseudo title="Prefer"
let deployConfigSchema = closed {
  region: string,
  replicas: integer,
}

let config = deployConfigSchema.parse(file)
```
