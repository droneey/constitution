---
level: must
fact-type: code-uses-value
about: {role: code, concept: configuration-provider}
with: [deployment]
tightens: configuration-inputs-read-only-by-the-configuration-provider
---

The **configuration provider** is one `BaseSettings` of pydantic-settings, whose fields and validators read and parse every **configuration input**.

## Why

A second settings model, or a variable read past the one, parses the configuration inputs in two places, so a missing or invalid setting is found one at a time, wherever each is read, instead of all at once where the provider is built.

## Examples

```py title="Avoid"
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SHOP_", frozen=True)

    database_url: PostgresDsn


STRIPE_API_KEY = os.environ["STRIPE_API_KEY"]
```

```py title="Prefer"
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SHOP_", frozen=True)

    database_url: PostgresDsn
    stripe_api_key: SecretStr
```
