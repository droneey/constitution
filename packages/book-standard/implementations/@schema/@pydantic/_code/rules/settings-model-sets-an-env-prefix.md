---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: through
  concept: pydantic-model
with:
- deployment
tightens: null
---

Every **pydantic model** that derives from `BaseSettings`, which reads a **setting its host hands** the **program**, sets an `env_prefix`.

## Why

Without a prefix the settings model reads a variable of the same name that another tool in the process's environment sets, so a setting nobody declared for the program enters it.

It builds on `configuration-enters-only-through-its-declaration`.

## Examples

```py title="Avoid"
class Settings(BaseSettings):
    model_config = SettingsConfigDict(frozen=True)

    database_url: PostgresDsn
```

```py title="Prefer"
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SHOP_", frozen=True)

    database_url: PostgresDsn
```
