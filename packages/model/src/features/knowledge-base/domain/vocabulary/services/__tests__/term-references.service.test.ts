import { describe, expect, it } from 'bun:test';

import type { RecordKey } from '../../../contents/value-objects';
import { RecordKind, ReferenceVia } from '../../../contents/value-objects';
import {
  buildRule,
  buildRuleTerms,
  readConcept,
} from '../../value-objects/__tests__/vocabulary.fixtures';
import { listTermReferences } from '../term-references.service';

const buildConceptKey = (id: string): RecordKey => ({
  id,
  kind: RecordKind.Concept,
});

describe('listTermReferences', () => {
  it('should give the concepts a definition names, those each rule uses and exempts, then those its bold names outside its scope', () => {
    // Arrange
    const rule = buildRule({
      id: 'keep-short',
      statement: 'Every **function** is short.',
    });
    const from = {
      id: 'keep-short',
      kind: RecordKind.Rule,
    };

    // Act
    const references = listTermReferences({
      definitions: [
        {
          concept: readConcept('{ id: function }'),
          terms: {
            names: new Set([
              'code',
            ]),
          },
        },
      ],
      ruleTerms: [
        {
          rule,
          terms: buildRuleTerms({
            exempts: new Set([
              'test',
            ]),
            outside: [
              'component',
            ],
            uses: new Set([
              'function',
            ]),
          }),
        },
        {
          rule,
          terms: buildRuleTerms(),
        },
      ],
    });

    // Assert
    expect(references).toStrictEqual([
      {
        from: buildConceptKey('function'),
        to: buildConceptKey('code'),
        via: ReferenceVia.Definition,
      },
      {
        from,
        to: buildConceptKey('function'),
        via: ReferenceVia.Uses,
      },
      {
        from,
        to: buildConceptKey('test'),
        via: ReferenceVia.Exempts,
      },
      {
        from,
        to: buildConceptKey('component'),
        via: ReferenceVia.Bold,
      },
    ]);
  });
});
