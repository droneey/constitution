---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: plugin
with: []
tightens: null
---

Every **plugin** a **preset** ships that holds a **rule** lies under `presets/plugins/<language>/` in the **chapter** of the **tool** whose **work** it does. A **plugin** that serves any **tool** it is handed and holds no **rule** lies under `presets/plugins/` in the **chapter** of the **language** it is written in, never in a **chapter** of a **tool** it serves.

## Why

A plugin filed under another tool's chapter is missed by whoever changes the tool whose work it does, and leaves with the wrong chapter; a shared plugin filed under one of the tools it serves looks like that tool's own and leaves with it while the others still run it, and filed in core it puts a language's file in the chapter that names no language.

## Examples

```text title="Avoid"
implementations/@js-runtime/@bun/_code/presets/plugins/shell/
└── image-scanned-for-its-system-packages.sh
```

```text title="Prefer"
implementations/@osv-scanner/_code/presets/plugins/shell/
└── image-scanned-for-its-system-packages.sh
```

```text title="Avoid"
implementations/@lefthook/_workflow/presets/plugins/shell/run-on-files.sh   read as lefthook's own
core/_code/presets/plugins/shell/run-on-files.sh                            core holding a shell script
```

```text title="Prefer"
languages/@shell/_code/presets/plugins/run-on-files.sh
```
