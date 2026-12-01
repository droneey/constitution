---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: protected-store
with: []
tightens: null
---

Every biometric unlock that guards data or an action opens it with a key, never with a yes alone. The key is one the **protected store** releases only after the unlock, whether by biometrics or by the device's passcode.

## Why

A prompt's yes is a value in the program's memory, which a tampered program returns without any finger, while a key the platform releases only after the unlock cannot be faked that way.

## Examples

```ts title="Avoid"
import * as LocalAuthentication from "expo-local-authentication";

const unlock = await LocalAuthentication.authenticateAsync({
  promptMessage: "Unlock your saved cards",
});

if (unlock.success) {
  showCards(await readCards()); // a yes alone opens the cards
}
```

```ts title="Prefer"
import * as SecureStore from "expo-secure-store";

const cardsKey = await SecureStore.getItemAsync("wallet.cards-key", {
  requireAuthentication: true,
  authenticationPrompt: "Unlock your saved cards",
});

if (cardsKey !== null) {
  showCards(await readCards(cardsKey));
}
```
