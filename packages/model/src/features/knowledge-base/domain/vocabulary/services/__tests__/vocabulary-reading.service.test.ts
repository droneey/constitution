import { describe, expect, it } from 'bun:test';

import type { KeptEntry } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { ParameterType, Tighten } from '../../../parameter/value-objects';
import type { Place } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildConcept, buildFactType, buildParameter } from '../vocabulary-reading.service';

const place: Place = {
  chapter: ChapterId.create('typescript'),
  slice: undefined,
};

const readEntry = (fields: string): KeptEntry => ({
  fields: readYamlMap(fields),
  id: 'x',
  place,
  where: 'languages/@typescript/vocabulary.yaml',
});

const buildFound = (code: FindingCode, ...detail: readonly string[]): Finding =>
  prepareFinding(LawFamily.Records, code)('x', ...detail);

describe('buildConcept', () => {
  it('should build a concept from its fields', () => {
    // Act
    const built = buildConcept(
      readEntry(`
        id: x
        preferred: function
        admitted: [routine, 1]
        kind-of: code
        part-of: [module]
        with: [react]
        definition: A **function** is code that takes inputs.
      `),
    );

    // Assert
    expect(built).toStrictEqual({
      findings: [],
      record: {
        admitted: [
          'routine',
        ],
        definition: 'A **function** is code that takes inputs.',
        id: 'x',
        kindOf: 'code',
        partOf: [
          'module',
        ],
        place,
        preferred: 'function',
        with: [
          'react',
        ],
      },
    });
  });

  it('should find each field a concept misses, and read it as none', () => {
    // Act
    const built = buildConcept(readEntry('{}'));

    // Assert
    expect(built).toStrictEqual({
      findings: [
        buildFound(FindingCode.MissingField, 'id'),
        buildFound(FindingCode.MissingField, 'preferred'),
        buildFound(FindingCode.MissingField, 'admitted'),
        buildFound(FindingCode.MissingField, 'kind-of'),
        buildFound(FindingCode.MissingField, 'part-of'),
        buildFound(FindingCode.MissingField, 'with'),
        buildFound(FindingCode.MissingField, 'definition'),
      ],
      record: {
        admitted: [],
        definition: undefined,
        id: 'x',
        kindOf: undefined,
        partOf: [],
        place,
        preferred: undefined,
        with: [],
      },
    });
  });
});

describe('buildFactType', () => {
  it('should build a fact type and its roles', () => {
    // Act
    const built = buildFactType(
      readEntry(`
        id: x
        reading: <caller> calls <callee>
        roles: [{ id: caller, concept: function }, { id: callee, concept: function }]
        with: []
      `),
    );

    // Assert
    expect(built).toStrictEqual({
      findings: [],
      record: {
        id: 'x',
        place,
        reading: '<caller> calls <callee>',
        roles: [
          {
            concept: 'function',
            id: 'caller',
          },
          {
            concept: 'function',
            id: 'callee',
          },
        ],
        with: [],
      },
    });
  });

  it('should find each role not written as an id and a concept, kept out of the record, and each the reading names that no role has', () => {
    // Act
    const { findings, record } = buildFactType(
      readEntry(`
        id: x
        reading: <caller> calls <callee> in <module>
        roles: [{ id: caller }, callee, { id: target, concept: function }, { concept: function }]
        with: []
      `),
    );

    // Assert
    expect({
      findings,
      roles: record.roles,
    }).toStrictEqual({
      findings: [
        buildFound(FindingCode.WrongType, FindingReason.RoleExpected, 'roles[1]'),
        buildFound(FindingCode.WrongType, FindingReason.RoleExpected, 'roles[2]'),
        buildFound(FindingCode.WrongType, FindingReason.RoleExpected, 'roles[4]'),
        buildFound(FindingCode.ReadingNamesNoRole, 'callee'),
        buildFound(FindingCode.ReadingNamesNoRole, 'module'),
      ],
      roles: [
        {
          concept: 'function',
          id: 'target',
        },
      ],
    });
  });

  it('should find a missing reading and a field a fact type does not hold, and no role unnamed', () => {
    // Act
    const { findings } = buildFactType(
      readEntry('{ colour: red, id: x, roles: [{ id: caller, concept: function }], with: [] }'),
    );

    // Assert
    expect(findings).toStrictEqual([
      buildFound(FindingCode.MissingField, 'reading'),
      buildFound(FindingCode.ExtraField, 'colour'),
    ]);
  });
});

describe('buildParameter', () => {
  it.each([
    {
      condition: 'a number that tightens lower',
      fields: 'type: number, tighten: lower',
      tighten: Tighten.Lower,
      type: ParameterType.Number,
    },
    {
      condition: 'a list that tightens to a subset',
      fields: 'type: list, tighten: subset',
      tighten: Tighten.Subset,
      type: ParameterType.List,
    },
    {
      condition: 'a text that does not tighten',
      fields: 'type: text, tighten: ~',
      tighten: Tighten.Unordered,
      type: ParameterType.Text,
    },
  ])('should build a parameter when it is $condition', ({ fields, tighten, type }) => {
    // Act
    const built = buildParameter(readEntry(`{ id: x, default: 400, ${fields} }`));

    // Assert
    expect(built).toStrictEqual({
      findings: [],
      record: {
        fallback: 400,
        id: 'x',
        place,
        tighten,
        type,
      },
    });
  });

  it.each<{
    readonly condition: string;
    readonly fields: string;
    readonly found: readonly Finding[];
    readonly tighten: Tighten;
    readonly type: ParameterType | undefined;
  }>([
    {
      condition: 'its type does not allow its tightening',
      fields: 'type: text, tighten: higher',
      found: [
        buildFound(
          FindingCode.BadValue,
          FindingReason.TightenOnType,
          'tighten',
          Tighten.Higher,
          ParameterType.Text,
        ),
      ],
      tighten: Tighten.Higher,
      type: ParameterType.Text,
    },
    {
      condition: 'it does not know its type and its tightening',
      fields: 'type: colour, tighten: tighter',
      found: [
        buildFound(FindingCode.BadValue, FindingReason.ValueNotAllowed, 'type', 'colour'),
        buildFound(FindingCode.BadValue, FindingReason.ValueNotAllowed, 'tighten', 'tighter'),
      ],
      tighten: Tighten.Unordered,
      type: undefined,
    },
    {
      condition: 'it does not know the type of a known tightening',
      fields: 'type: colour, tighten: lower',
      found: [
        buildFound(FindingCode.BadValue, FindingReason.ValueNotAllowed, 'type', 'colour'),
      ],
      tighten: Tighten.Lower,
      type: undefined,
    },
    {
      condition: 'it does not know the tightening of a known type',
      fields: 'type: text, tighten: tighter',
      found: [
        buildFound(FindingCode.BadValue, FindingReason.ValueNotAllowed, 'tighten', 'tighter'),
      ],
      tighten: Tighten.Unordered,
      type: ParameterType.Text,
    },
  ])(
    'should find what a parameter breaks, and read what it does not know as none, when $condition',
    ({ fields, found, tighten, type }) => {
      // Act
      const { findings, record } = buildParameter(
        readEntry(`{ id: x, default: camel, ${fields} }`),
      );

      // Assert
      expect({
        findings,
        tighten: record.tighten,
        type: record.type,
      }).toStrictEqual({
        findings: found,
        tighten,
        type,
      });
    },
  );
});
