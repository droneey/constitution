import { describe, expect, it } from 'bun:test';

import type { Reference } from '../../../contents/value-objects';
import { RecordKind, ReferenceVia } from '../../../contents/value-objects';
import type { RuleTerms } from '../../value-objects';
import { buildConceptRecord, buildRule } from '../../value-objects/__tests__/vocabulary.fixtures';
import { listTermReferences } from '../term-references.service';

const noTerms: RuleTerms = {
  admitted: [],
  ambiguous: [],
  exempts: new Set(),
  nothing: [],
  outside: [],
  terms: [],
  unmarked: [],
  uses: new Set(),
};

const rule = buildRule({
  id: 'keep-short',
  statement: 'Every **function** is short.',
});

describe('listTermReferences', () => {
  it.each<{
    readonly condition: string;
    readonly references: readonly Reference[];
    readonly terms: RuleTerms;
  }>([
    {
      condition: 'when its statement names no concept',
      references: [],
      terms: noTerms,
    },
    {
      condition: 'when its statement uses a concept and its exemption another',
      references: [
        {
          from: {
            id: 'keep-short',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'function',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Uses,
        },
        {
          from: {
            id: 'keep-short',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'test',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Exempts,
        },
      ],
      terms: {
        ...noTerms,
        exempts: new Set([
          'test',
        ]),
        uses: new Set([
          'function',
        ]),
      },
    },
    {
      condition: 'when its bold names a concept outside its scope',
      references: [
        {
          from: {
            id: 'keep-short',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'component',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Bold,
        },
      ],
      terms: {
        ...noTerms,
        outside: [
          'component',
        ],
      },
    },
  ])(
    "should give a rule's references to the concepts it names $condition",
    ({ references, terms }) => {
      // Act
      const found = listTermReferences({
        definitions: [],
        ruleTerms: [
          {
            rule,
            terms,
          },
        ],
      });

      // Assert
      expect(found).toStrictEqual(references);
    },
  );

  it("should give a concept's references to the concepts its definition names", () => {
    // Act
    const found = listTermReferences({
      definitions: [
        {
          concept: buildConceptRecord({
            id: 'function',
          }),
          terms: {
            names: new Set([
              'code',
            ]),
          },
        },
      ],
      ruleTerms: [],
    });

    // Assert
    expect(found).toStrictEqual([
      {
        from: {
          id: 'function',
          kind: RecordKind.Concept,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Definition,
      },
    ]);
  });
});
