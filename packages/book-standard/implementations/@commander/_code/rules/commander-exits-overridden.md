---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: program
with: []
tightens: null
---

Every commander **program** owns its exits and output. It calls `exitOverride()` and `configureOutput` with its own `writeOut`, `writeErr` and `outputError`, and each `addCommand` **subcommand** calls `copyInheritedSettings(program)`. Each **subcommand** gets its description, options and action from its **factory**, never after the **program** receives it. A `CommanderError` with `exitCode` 0 ends with 0, and any other with the usage code 2. No action raises one by `error()`: a **failure** of its **work** is thrown as the **program**'s own. It runs by `await program.parseAsync(argv)` inside its one **handler of last resort**, never by `parse`.

## Why

Commander otherwise exits with 1 and writes to the process streams itself, and `addCommand` copies none of the settings — commander's readme. `parse` returns before an asynchronous action ends, so its failure is never awaited.

## Examples

```ts title="Avoid"
// src/root/program.ts
export const createProgram = (dependencies: ShopDependencies): Command =>
  new Command('shop').addCommand(createRefundCommand(dependencies));
```

```ts title="Prefer"
// src/root/program.ts
export const createProgram = (dependencies: ShopDependencies): Command => {
  const { terminal } = dependencies;
  const program = new Command('shop')
    .exitOverride()
    .configureOutput({
      writeOut: (text) => terminal.writeStdout(text),
      writeErr: (text) => terminal.writeStderr(text),
      outputError: (text, write) => write(terminal.styleError(text)),
    });

  return program.addCommand(createRefundCommand(dependencies).copyInheritedSettings(program));
};
```

```ts title="Avoid"
const getExitCode = (failure: unknown): ExitCode =>
  failure instanceof CommanderError ? failure.exitCode : getFailureExitCode(failure);
```

```ts title="Prefer"
const getExitCode = (failure: unknown): ExitCode => {
  if (failure instanceof CommanderError) {
    return failure.exitCode === 0 ? ExitCode.Success : ExitCode.Usage;
  }

  return getFailureExitCode(failure);
};
```
