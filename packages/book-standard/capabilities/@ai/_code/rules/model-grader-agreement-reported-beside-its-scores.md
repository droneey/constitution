---
level: should
fact-type: activity-reports-quality
about: {role: quality, concept: score}
with: []
tightens: null
---

Every **score** a language-model grader gives is reported beside that grader's agreement with people's grades.

## Why

A score shown without its grader's agreement with people reads as firmly from a grader that often disagrees with them as from one that seldom does, so its reader cannot tell how far to trust it.

## Examples

```text title="Avoid"
reply-tone eval
score                     0.86 ± 0.02
```

```text title="Prefer"
reply-tone eval
score                     0.86 ± 0.02
grader                    judge-2025-06-01
agreement with people     0.81 over 120 cases
```
