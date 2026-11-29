---
level: must
fact-type: code-compares-value
about: {role: value, concept: secret}
with: []
tightens: secret-compared-in-constant-time
---

Every **secret**, such as a **token**, a signature or a key, is compared with `hmac.compare_digest`, never with `==`.

## Why

`==` stops at the first character that differs, so its timing tells an attacker how much of a guess was right.

## Examples

```py title="Avoid"
def check_is_webhook_authentic(payload: bytes, signature: bytes, key: bytes) -> bool:
    expected = hmac.new(key, payload, hashlib.sha256).hexdigest().encode()

    return expected == signature
```

```py title="Prefer"
def check_is_webhook_authentic(payload: bytes, signature: bytes, key: bytes) -> bool:
    expected = hmac.new(key, payload, hashlib.sha256).hexdigest().encode()

    return hmac.compare_digest(expected, signature)
```
