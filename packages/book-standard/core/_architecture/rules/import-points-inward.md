---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: import
with: []
tightens: null
---

Every **import** points **inward**, toward **stability**, in the order the layout gives,
never the reverse way.
It holds for an **import** made only for **types**.
The **production code** of every **domain layer** imports, of the **program**'s **code**,
only that **domain layer** and the **kernel** outside the **kernel**'s `${parameter.contract}/`,
never a **port**, a **use case** or anything of the **presentation**.
The **production code** of every **application layer** imports, of the **program**'s **code**,
only that **application layer**, its **domain layer**, the **kernel** and,
in a **composition module**, the **surfaces** of the **features** it composes, never an **adapter**,
a **presentation** or the **composition root**.
Of the **program**'s **code**,
the **production code** of the **kernel** imports only the **kernel**,
and beyond it only the data **files** the **kernel**'s **values** are read from,
the **standard library** and the installed **dependencies** its role admits.
No **production code** but an **entry file** imports the **composition root**.
No **production code** of a **presentation** imports an **adapter**.
No **production code** outside an **integration** imports an **integration** of any **package**.
No **production code** of a **package** imports its
`${parameter.source-folder}/${parameter.further-published-entry}/` from outside it.
Exempt: an **import** that hands an **integration** to the **framework** it plugs into,
from a **file** that holds that **framework**'s **configuration**.

## Why

An outward import lets a volatile detail break a stable rule.
A domain layer or the kernel that imports outward changes whenever what it imports does,
and a change of the kernel then reaches every feature at once.
A use case that knows an adapter,
a transport or the root can run nowhere else and can no longer be tested with fakes.
Code that imports an integration loads the framework it plugs into for every consumer,
and code that imports only its types still changes whenever that framework's API does,
and code that imports an entry its package publishes for others changes with every change made
for them, or runs on what only they are given, such as the modules a build supplies in memory —
the dependency rule and the stable dependencies principle.

## Examples

```mermaid title="Diagram"
flowchart LR
  entries[Entry files and root] --> presentation[Program's presentation]
  integrations[Integrations] --> presentation
  published[Further published entries] --> presentation
  presentation --> composition[Composition]
  composition --> featurePresentation[Feature presentation]
  featurePresentation --> application[Feature application]
  application --> domain[Feature domain]
  domain --> kernel[Kernel]
  infrastructure[Adapter module] --> application
  presentation --> shared[Shared and libs]
  infrastructure --> shared
```

```pseudo title="Avoid"
# root/server-content
import { sitePlugin } from "docs-builder/bundler-plugin"
```

```pseudo title="Prefer"
# bundler.config
import { sitePlugin } from "docs-builder/bundler-plugin"

plugins = [sitePlugin()]
```
