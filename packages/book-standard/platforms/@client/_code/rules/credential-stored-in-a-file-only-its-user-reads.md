---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: credential}
with: []
tightens: null
---

While a **device program**'s **platform** offers no **protected store**, every **credential** the **device program** stores is stored in a **device file** only its **user** can read.

## Why

Code the program does not control (an injected script, a compromised dependency, another app) reads plain storage and sends what it finds away.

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
