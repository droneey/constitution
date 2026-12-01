---
level: must
fact-type: value-has-type
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** a **pydantic model** holds that is a **token**, a **password** or a key is typed `SecretStr`.

## Why

A secret typed `str` prints and serialises in clear, so a pydantic model logged or dumped whole leaks it, while `SecretStr` prints and serialises as asterisks.

## Examples

```py title="Avoid"
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SHOP_", frozen=True)

    stripe_api_key: str
```

```py title="Prefer"
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SHOP_", frozen=True)

    stripe_api_key: SecretStr
```
