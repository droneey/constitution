---
level: should
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: compound-root}
with: []
tightens: null
---

Every **compound's root** shares its **state** with its parts, the choreography of its animated **regions** included, through its **React context** in `<name>.context.ts`, never through **props** the consumer threads.

## Why

Props threaded through the consumer's markup make every consumer wire what the root decides, and each new part adds a prop to every place the compound is used.

It builds on `component-with-regions-is-a-compound`.

## Examples

```tsx title="Avoid"
<Accordion openId={openId} onOpenIdChange={setOpenId}>
  <Accordion.Item id="shipping" openId={openId} onOpenIdChange={setOpenId} />
  <Accordion.Item id="billing" openId={openId} onOpenIdChange={setOpenId} />
</Accordion>
```

```tsx title="Prefer"
// accordion.context.ts
export const AccordionContext = createContext<AccordionState | undefined>(undefined);

// accordion-item.tsx
export const AccordionItem = ({ id, children }: AccordionItemProps): ReactElement => {
  const accordion = useAccordion();

  return <section hidden={accordion.openId !== id}>{children}</section>;
};
```
