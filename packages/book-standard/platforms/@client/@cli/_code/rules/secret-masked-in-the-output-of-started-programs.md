---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: output
with: []
tightens: secret-kept-out-of-output
---

Every **secret** a **run** knows is masked in the **output** of every **program** it starts,
before the **run** prints that **output**.

## Why

Terminal output lands in automation's logs and on shared screens,
and a program the run starts prints what it was given,
so a secret it echoes is leaked to everyone who reads them.

## Examples

```ts title="Avoid"
const apply = await processes.run("terraform", ["apply", "-input=false"], {
  env: { TF_VAR_database_password: secrets.databasePassword },
});

stderr.write(apply.output); // a module that echoes the password prints it
```

```ts title="Prefer"
const apply = await processes.run("terraform", ["apply", "-input=false"], {
  env: { TF_VAR_database_password: secrets.databasePassword },
});

stderr.write(maskSecrets(apply.output, [secrets.databasePassword]));
```
