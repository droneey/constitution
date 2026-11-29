---
level: must
fact-type: rule-lies-in-artefact
about: {role: rule, concept: rule}
with: []
tightens: null
---

Every **rule** lies in the **slice** of what it governs. While its **book** has a **code slice**, an **architecture slice**, a **workflow slice** and an **authoring slice**, a **rule** on how to make a working **program**, its **code**, its data, its **errors**, its security, its **interface** and the **specs** that show it works, lies in the **code slice**. A **rule** on how to organise the **program**, its **modules**, its layers, the dependencies between them and where **code** lives, lies in the **architecture slice**. A **rule** on the harness around the **program** that does not change what it does, such as version control, commits, **review**, **checks** and continuous integration, taking in and updating **dependencies**, builds and images, releases, publishing, deployment and the process of the team and its **agents**, lies in the **workflow slice**. A **rule** on how the **book** itself is written lies in the **authoring slice**, and every **rule** that needs a **term** a **slice** defines lies in that **slice**, so one that needs two **slices** is split into **rules** of one **slice** each.

## Why

A project turns off a slice it does not share, so a rule in the wrong slice is lost to a project that needs it or binds one that left its subject out; the test is the kind of book the rule would stand in: Clean Code, Clean Architecture, Continuous Delivery and DevOps, or a style guide for the book itself.

## Examples

```text title="Avoid"
capabilities/@version-control/_code/rules/
├── commit-header-follows-conventional-commits.md     a commit's message: the harness
└── text-stored-with-one-line-ending.md
core/_code/rules/domain-imports-only-itself-and-the-kernel.md   where code lives: its organisation
```

```text title="Prefer"
capabilities/@version-control/_code/rules/text-stored-with-one-line-ending.md
capabilities/@version-control/_workflow/rules/commit-header-follows-conventional-commits.md
core/_architecture/rules/domain-imports-only-itself-and-the-kernel.md
```

```text title="Avoid"
core/_architecture/rules/use-case-reviewed-before-it-merges.md
```

```text title="Prefer"
core/_architecture/rules/use-case-holds-one-command.md
core/_workflow/rules/change-reviewed-before-it-merges.md
```
