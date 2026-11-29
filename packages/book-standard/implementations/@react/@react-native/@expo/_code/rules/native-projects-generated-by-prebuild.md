---
level: must
fact-type: activity-changes-artefact
about: {role: artefact, concept: generated-file}
with: []
tightens: generated-file-never-edited
---

Every **native project file**, in `ios/` and `android/`, the **folders** prebuild writes, is a **generated file**: it changes only by prebuild writing it again from `app.config.ts` and its config **plugins**, never by hand.

## Why

Prebuild writes the native projects again from the configuration, so a change made in them by hand is lost on the next generation, while one made in `app.config.ts` or a config plugin is applied every time.

## Examples

```xml title="Avoid"
<!-- ios/Shop/Info.plist -->
<key>NSCameraUsageDescription</key>
<string>Scan a product barcode to add it to your cart.</string>
```

```ts title="Prefer"
// app.config.ts
import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Shop',
  slug: 'shop',
  plugins: [
    ['expo-camera', { cameraPermission: 'Scan a product barcode to add it to your cart.' }],
  ],
};

export default config;
```
