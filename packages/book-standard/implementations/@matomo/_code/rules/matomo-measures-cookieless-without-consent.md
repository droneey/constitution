---
level: must
fact-type: processing-consent-allows-processing
about:
  role: processing
  concept: matomo-measurement
with: []
tightens: processing-waits-for-its-consent
---

Every **measurement** Matomo makes without the **person**'s consent stores nothing on their device, `disableCookies` or `requireCookieConsent` being set before the first push.

## Why

Matomo sets its cookies from the first page view unless told otherwise, and a cookie set where no consent was asked stores on the device what only consent would allow.

## Examples

```ts title="Avoid"
// src/infrastructure/matomo/matomo-tracker.adapter.ts
export const startMatomo = (paq: MatomoQueue, config: MatomoConfig): void => {
  paq.push(['setTrackerUrl', `${config.url}matomo.php`]);
  paq.push(['setSiteId', config.siteId]);
};
```

```ts title="Prefer"
// src/infrastructure/matomo/matomo-tracker.adapter.ts
export const startMatomo = (paq: MatomoQueue, config: MatomoConfig): void => {
  paq.push(['disableCookies']);
  paq.push(['setTrackerUrl', `${config.url}matomo.php`]);
  paq.push(['setSiteId', config.siteId]);
};
```
