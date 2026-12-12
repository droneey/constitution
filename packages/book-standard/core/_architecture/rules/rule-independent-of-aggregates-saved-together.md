---
level: must
fact-type: code-makes-decision
about:
  role: decision
  concept: business-rule
with: []
tightens: null
---

No **rule of the business** relies on several **aggregates** being saved together:
an **invariant** across them at once makes them one **aggregate**,
one that may lag is kept by a **reaction** to the **event** of the change,
and being created together binds nothing.

## Why

An invariant left to a transaction
that happens to save both aggregates breaks the first time one of them is saved alone —
model true invariants in consistency boundaries.

## Examples

```pseudo title="Avoid"
# library/application/use-cases/commands/lend-book.use-case
let loan = Loan.open(input.loanId, input.bookId, input.memberId)
let member = Member.addLoan(foundMember, input.loanId)

# Why: saved in one transaction, so a member never exceeds the loan limit
call store.saveTogether([loan, member], context)
```

```pseudo title="Prefer"
# library/domain/member/transitions/member.transitions
function borrow(member, loanId)
  if member.loanIds.size >= LOAN_LIMIT then
    throw new LoanLimitReachedError({ memberId: member.id })

  return { ...member, loanIds: member.loanIds + [loanId] }

# library/application/use-cases/commands/lend-book.use-case
call memberRepository.save(Member.borrow(foundMember, input.loanId), context)
```
