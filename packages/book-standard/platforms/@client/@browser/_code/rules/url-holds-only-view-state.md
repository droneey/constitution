---
level: must
fact-type: value-holds-value
about:
  role: part
  concept: state
with:
- presentation
tightens: null
---

Every piece of **state** the **program** writes into a **screen**'s **address** is view **state**,
which a **link** or a reload brings back.
Such view **state** includes a filter, a sort, a page of results,
a selection and the open tab panel.
Exempt: a parameter another party's protocol puts in the **address** it sends the **person** back
to, such as a sign-in callback's code and state.

## Why

State a page's URL holds is shared with every link, bookmark and history entry made from it,
so state that no link should bring back, such as a draft or a one-time result,
is replayed by each of them.

## Examples

```tsx title="Avoid"
const saveReviewDraft = (text: string): void => {
  setSearchParams({ status, reviewDraft: text }); // every link to the page replays the draft
};
```

```tsx title="Prefer"
const saveReviewDraft = (text: string): void => {
  setReviewDraft(text);
};
```
