---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: credential}
with: []
tightens: null
---

Every **credential** a **device program** stores, such as a session or a **token**, is stored only in the **protected store**. It is never written where other **code** on the device can read it, such as storage every script of a **page** reads, a **device file** another app reads or a backup. Exempt: a **credential** of a **device program** whose **platform** offers no **protected store**.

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
