---
level: must
fact-type: artefact-reached-through-artefact
about: {role: through, concept: pydantic-model}
with: [deployment]
tightens: null
---

No **pydantic model** that derives from `BaseSettings`, which reads a **setting its host hands** the **program**, loosens its default `extra='forbid'`.

## Why

With `extra` loosened, a key the settings model does not declare in a dotenv file it reads, a misspelt one among them, is dropped in silence or kept unread instead of failing the start.

It builds on `configuration-enters-only-through-its-declaration`.

## Examples

```py title="Avoid"
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SHOP_", extra="ignore", frozen=True)

    database_url: PostgresDsn
```

```py title="Prefer"
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SHOP_", frozen=True)

    database_url: PostgresDsn
```
