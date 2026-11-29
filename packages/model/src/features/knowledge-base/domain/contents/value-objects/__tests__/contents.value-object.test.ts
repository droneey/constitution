import { describe, expect, it } from 'bun:test';

import { getRuleName, RecordKey, RecordKind } from '../contents.value-object';

describe('RecordKey.getName', () => {
  it.each<{
    readonly condition: string;
    readonly id: string;
    readonly kind: RecordKind;
    readonly name: string;
  }>([
    {
      condition: 'when it keys a concept',
      id: 'module',
      kind: RecordKind.Concept,
      name: 'concept:module',
    },
    {
      condition: 'when it keys a fact type',
      id: 'calls',
      kind: RecordKind.FactType,
      name: 'fact-type:calls',
    },
  ])('should name a record by its kind and its id $condition', ({ id, kind, name }) => {
    // Act
    const written = RecordKey.getName({
      id,
      kind,
    });

    // Assert
    expect(written).toBe(name);
  });
});

describe('getRuleName', () => {
  it('should name a rule as the record key of its id', () => {
    // Act
    const written = getRuleName('keep-short');

    // Assert
    expect(written).toBe('rule:keep-short');
  });
});
