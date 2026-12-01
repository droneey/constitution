---
level: must
fact-type: occurrence-causes-occurrence
about:
  role: consequence
  concept: matomo-measurement
with: []
tightens: objection-honoured
---

Every **person**'s objection keeps Matomo's **measurement** off in that browser, from the next **event** until the **person** takes it back. Where tracking runs without consent, `optUserOut` records the objection and `forgetUserOptOut` takes it back; their `mtm_consent_removed` **cookie**, which holds no record a **measurement** makes, is the one **cookie** the tracker still sets under `disableCookies`.

## Why

Anonymous measurement rests on the program's legitimate interest, which a person may object to, and an objection the next page forgets is not honoured.

## Examples

```ts title="Avoid"
// src/infrastructure/matomo/matomo-tracker.adapter.ts
export const createMatomoTracker = (paq: MatomoQueue): AnalyticsTrackerPort => {
  let isObjected = false;

  return {
    object: () => {
      isObjected = true;
    },
    trackPage: (route) => {
      if (!isObjected) {
        paq.push(['setCustomUrl', route.template]);
        paq.push(['trackPageView', route.title]);
      }
    },
  };
};
```

```ts title="Prefer"
// src/infrastructure/matomo/matomo-tracker.adapter.ts
export const createMatomoTracker = (paq: MatomoQueue): AnalyticsTrackerPort => ({
  object: () => {
    paq.push(['optUserOut']);
  },
  withdrawObjection: () => {
    paq.push(['forgetUserOptOut']);
  },
  trackPage: (route) => {
    paq.push(['setCustomUrl', route.template]);
    paq.push(['trackPageView', route.title]);
  },
});
```
