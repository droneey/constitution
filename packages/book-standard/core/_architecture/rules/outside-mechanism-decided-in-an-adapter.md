---
level: should
fact-type: code-makes-decision
about:
  role: decision
  concept: decision
with: []
tightens: null
---

Every **decision** over a mechanism of the outside world,
such as **writing** to a terminal in **colour** or plain,
the **process**'s streams or a closed pipe, lives in an **adapter**.

## Why

A mechanism of the outside world decided outside its adapter, in the root or elsewhere,
sits where no case of that adapter proves it and changes apart from the system it serves —
Humble Object.

## Examples

```pseudo title="Avoid"
# presentation/subcommands/list-orders
function listOrders(args, { getOrders, output }, context)
  let rows = getOrders(parseListOrdersInput(args), context)

  if output.isTerminal then
    output.write(colour(rows))
  else
    output.write(formatPlain(rows))
```

```pseudo title="Prefer"
# infrastructure/terminal/terminal-output.adapter
function createTerminalOutput(stream)
  return {
    writeRows(rows)
      if stream.isTerminal then
        stream.write(colour(rows))
      else
        stream.write(formatPlain(rows))
  }

# presentation/subcommands/list-orders
function listOrders(args, { getOrders, output }, context)
  output.writeRows(getOrders(parseListOrdersInput(args), context))
```
