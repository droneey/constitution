---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: credential
with: []
tightens: null
---

While a **device program**'s **platform** offers a **protected store**,
every **credential** it stores is stored only there.
Such a **credential**, a session or a **token** among them,
is never written where other **code** on the device can read it,
such as storage every script of a **page** reads, a **device file** another app reads or a backup.
While its **platform** offers none,
every **credential** the **device program** stores is stored in a **device file** only its **user**
can read.

## Why

Code the program does not control
(an injected script, a compromised dependency, another app)
reads plain storage and sends what it finds away,
so a credential is kept in the narrowest place its platform offers: the protected store, or,
where there is none, a file only its user can read.

## Examples

```ts title="Avoid"
import AsyncStorage from "@react-native-async-storage/async-storage";

await AsyncStorage.setItem("session.refresh-token", session.refreshToken); // plain storage
```

```ts title="Prefer"
import * as SecureStore from "expo-secure-store";

await SecureStore.setItemAsync("session.refresh-token", session.refreshToken, {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
});
```
