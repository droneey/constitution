---
level: must
fact-type: set-has-member
about: {role: set, concept: map-of-exit-codes}
with: []
tightens: closed-set-declared-as-one-enumeration
---

Every **exit code** takes its meaning from the **program**'s one **map of exit codes**, the same in every **subcommand**.

## Why

A script decides what to do from the exit code alone, so a code that means one thing in one subcommand and another elsewhere sends it wrong — a single source of truth.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/bindings/commands/export-orders.ts
return 3;

// src/features/orders/presentation/bindings/commands/import-orders.ts
return 3; // "no orders matched" in export, "file not found" here
```

```ts title="Prefer"
// src/presentation/exit-code.ts
export enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 2,
  NothingMatched = 3,
  Defect = 70,
  Interrupted = 130,
  ClosedPipe = 141,
  Terminated = 143,
}

// src/features/orders/presentation/bindings/commands/export-orders.ts
return ExitCode.NothingMatched;
```
