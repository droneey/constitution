---
level: must
fact-type: code-calls-code
about: {role: caller, concept: use-case}
with: []
tightens: null
---

Every **fact** only a **port** can answer that the **domain model** decides on, as whether a name is taken or an **answer** of another **feature**, the **use case** gets from that **port** first and hands to the **domain model** as a **value**.

## Why

A rule decided in a use case on a port's answer is skipped by the next use case that changes the same aggregate and proven only through fakes — a functional core in an imperative shell.

## Examples

```pseudo title="Avoid"
# users/application/use-cases/commands/rename-user.use-case
import UserNotFoundError from "../../../errors"

function createRenameUser({ userRepository })
  return function(input, context)
    let user = userRepository.find(input.userId, context)

    if user is <absent> then
      throw new UserNotFoundError(input.userId)

    if userRepository.checkIsNameTaken(input.name, context) then
      throw new NameTakenError(input.name)

    call userRepository.save(rename(user, input.name), context)
```

```pseudo title="Prefer"
# users/application/use-cases/commands/rename-user.use-case
import UserNotFoundError from "../../../errors"

function createRenameUser({ userRepository })
  return function(input, context)
    let user = userRepository.find(input.userId, context)

    if user is <absent> then
      throw new UserNotFoundError(input.userId)

    let isNameTaken = userRepository.checkIsNameTaken(input.name, context)

    call userRepository.save(rename(user, input.name, isNameTaken), context)

# users/application/errors/user-not-found.error
type UserNotFoundError = { code: "user-not-found", userId: UserId }

# users/domain/user/transitions/user.transitions
function rename(user, name, isNameTaken)
  if isNameTaken then
    throw new NameTakenError(name)

  return { ...user, name }
```
