---
level: must
fact-type: processing-consent-allows-processing
about: {role: processing, concept: matomo-measurement}
with: []
tightens: processing-waits-for-its-consent
---

Wherever the law that binds the **product** subjects Matomo's **measurement** to consent, `requireConsent` is set before the first push. Tracking then starts only on the consent the **person** gave.

## Why

Without it, Matomo tracks from the first page view, before the person has chosen.

## Examples

```ts title="Avoid"
// src/infrastructure/matomo/matomo-tracker.adapter.ts
export const startMatomo = (paq: MatomoQueue, config: MatomoConfig): void => {
  paq.push(['setTrackerUrl', `${config.url}matomo.php`]);
  paq.push(['setSiteId', config.siteId]);
  paq.push(['trackPageView']);
};
```

```ts title="Prefer"
// src/infrastructure/matomo/matomo-tracker.adapter.ts
export const startMatomo = (paq: MatomoQueue, config: MatomoConfig): void => {
  paq.push(['requireConsent']);
  paq.push(['setTrackerUrl', `${config.url}matomo.php`]);
  paq.push(['setSiteId', config.siteId]);
};

export const grantMatomoConsent = (paq: MatomoQueue): void => {
  paq.push(['setConsentGiven']);
};
```
