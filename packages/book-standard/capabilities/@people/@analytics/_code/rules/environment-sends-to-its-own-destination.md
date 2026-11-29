---
level: must
fact-type: code-delivers-event
about: {role: event, concept: analytics-event}
with: []
tightens: null
---

Every **deployment environment** sends its **analytics events** to its own destination or to none.

## Why

One test run sent to production's reports is a spike nobody can take back out.

## Examples

```pseudo title="Avoid"
# root/analytics
function createAnalyticsSinks(config)
  return [createWebAnalyticsSink({ project: "shop-production" })]  # staging and tests too
```

```pseudo title="Prefer"
# root/analytics
function createAnalyticsSinks(config)
  if config.analyticsProject is <absent> then
    return []

  return [createWebAnalyticsSink({ project: config.analyticsProject })]

# config/environments
production: { analyticsProject: "shop-production" }
staging:    { analyticsProject: "shop-staging" }
test:       { analyticsProject: <absent> }
```

## Faults
