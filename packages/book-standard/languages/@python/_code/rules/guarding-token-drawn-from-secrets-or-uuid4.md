---
level: must
fact-type: value-built-by-code
about: {role: value, concept: token}
with: []
tightens: guarding-token-from-a-cryptographic-random-source
---

Every **token**, nonce or **identifier** that guards **access** is drawn from the `secrets` **module** or `uuid.uuid4()`, never from `random`.

## Why

`random` is a predictable generator whose next values follow from the ones it gave, so whoever sees a few of them guesses the next token, nonce or identifier.

## Examples

```py title="Avoid"
def create_password_reset_token() -> str:
    return "".join(random.choices(string.ascii_letters + string.digits, k=32))
```

```py title="Prefer"
def create_password_reset_token() -> str:
    return secrets.token_urlsafe(32)
```
