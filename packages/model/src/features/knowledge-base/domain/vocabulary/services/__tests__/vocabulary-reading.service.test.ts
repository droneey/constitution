import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { KeptEntry, YamlValue } from '../../../document/value-objects';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import {
  listOfCode,
  readMeanings,
} from '../../../finding/value-objects/__tests__/finding.fixtures';
import { ParameterType, Tighten } from '../../../parameter/value-objects';
import type { Place } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildConcept, buildFactType, buildParameter } from '../vocabulary-reading.service';

const place: Place = {
  chapter: ChapterId.create('typescript'),
  slice: undefined,
};

const buildEntry = (id: string, fields: Readonly<Record<string, YamlValue>>): KeptEntry => ({
  fields: buildMap(fields),
  id,
  place,
  where: 'languages/@typescript/vocabulary.yaml',
});

describe('buildConcept', () => {
  it('should build a concept from its fields', () => {
    // Act
    const built = buildConcept(
      buildEntry('function', {
        admitted: [
          'routine',
          1,
        ],
        definition: 'A **function** is code that takes inputs.',
        id: 'function',
        'kind-of': 'code',
        'part-of': [
          'module',
        ],
        preferred: 'function',
        with: [
          'react',
        ],
      }),
    );

    // Assert
    expect(built).toStrictEqual({
      findings: [],
      record: {
        admitted: [
          'routine',
        ],
        definition: 'A **function** is code that takes inputs.',
        id: 'function',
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

  it('should find each field a concept misses', () => {
    // Act
    const built = buildConcept(buildEntry('function', {}));

    // Assert
    expect(readMeanings(built.findings)).toStrictEqual([
      [
        FindingCode.MissingField,
        'function',
        'id',
      ],
      [
        FindingCode.MissingField,
        'function',
        'preferred',
      ],
      [
        FindingCode.MissingField,
        'function',
        'admitted',
      ],
      [
        FindingCode.MissingField,
        'function',
        'kind-of',
      ],
      [
        FindingCode.MissingField,
        'function',
        'part-of',
      ],
      [
        FindingCode.MissingField,
        'function',
        'with',
      ],
      [
        FindingCode.MissingField,
        'function',
        'definition',
      ],
    ]);
  });

  it('should read each field a concept misses as none', () => {
    // Act
    const built = buildConcept(buildEntry('function', {}));

    // Assert
    expect(built.record).toStrictEqual({
      admitted: [],
      definition: undefined,
      id: 'function',
      kindOf: undefined,
      partOf: [],
      place,
      preferred: undefined,
      with: [],
    });
  });
});

describe('buildFactType', () => {
  it('should build a fact type and its roles', () => {
    // Act
    const built = buildFactType(
      buildEntry('calls', {
        id: 'calls',
        reading: '<caller> calls <callee>',
        roles: [
          buildMap({
            concept: 'function',
            id: 'caller',
          }),
          buildMap({
            concept: 'function',
            id: 'callee',
          }),
        ],
        with: [],
      }),
    );

    // Assert
    expect(built).toStrictEqual({
      findings: [],
      record: {
        id: 'calls',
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

  it('should find each role not written as an id and a concept', () => {
    // Act
    const built = buildFactType(
      buildEntry('calls', {
        id: 'calls',
        reading: '<caller> calls <callee> in <module>',
        roles: [
          buildMap({
            id: 'caller',
          }),
          'callee',
          buildMap({
            concept: 'function',
            id: 'target',
          }),
          buildMap({
            concept: 'function',
          }),
        ],
        with: [],
      }),
    );

    // Assert
    expect(readMeanings(listOfCode(built.findings, FindingCode.WrongType))).toStrictEqual([
      [
        FindingCode.WrongType,
        'calls',
        FindingReason.RoleExpected,
        'roles[1]',
      ],
      [
        FindingCode.WrongType,
        'calls',
        FindingReason.RoleExpected,
        'roles[2]',
      ],
      [
        FindingCode.WrongType,
        'calls',
        FindingReason.RoleExpected,
        'roles[4]',
      ],
    ]);
  });

  it('should find each role the reading names that no role has', () => {
    // Act
    const built = buildFactType(
      buildEntry('calls', {
        id: 'calls',
        reading: '<caller> calls <callee> in <module>',
        roles: [
          buildMap({
            id: 'caller',
          }),
          'callee',
          buildMap({
            concept: 'function',
            id: 'target',
          }),
          buildMap({
            concept: 'function',
          }),
        ],
        with: [],
      }),
    );

    // Assert
    expect(readMeanings(listOfCode(built.findings, FindingCode.ReadingNamesNoRole))).toStrictEqual([
      [
        FindingCode.ReadingNamesNoRole,
        'calls',
        'callee',
      ],
      [
        FindingCode.ReadingNamesNoRole,
        'calls',
        'module',
      ],
    ]);
  });

  it('should keep only the roles written as an id and a concept', () => {
    // Act
    const built = buildFactType(
      buildEntry('calls', {
        id: 'calls',
        reading: '<caller> calls <callee> in <module>',
        roles: [
          buildMap({
            id: 'caller',
          }),
          'callee',
          buildMap({
            concept: 'function',
            id: 'target',
          }),
          buildMap({
            concept: 'function',
          }),
        ],
        with: [],
      }),
    );

    // Assert
    expect(built.record.roles).toStrictEqual([
      {
        concept: 'function',
        id: 'target',
      },
    ]);
  });
});

describe('buildFactType, its reading and fields', () => {
  it('should find no role unnamed when the fact type has no reading', () => {
    // Act
    const built = buildFactType(
      buildEntry('calls', {
        id: 'calls',
        roles: [
          buildMap({
            concept: 'function',
            id: 'caller',
          }),
        ],
        with: [],
      }),
    );

    // Assert
    expect(readMeanings(listOfCode(built.findings, FindingCode.ReadingNamesNoRole))).toStrictEqual(
      [],
    );
  });

  it('should find a field a fact type does not hold', () => {
    // Act
    const built = buildFactType(
      buildEntry('calls', {
        colour: 'red',
        id: 'calls',
        reading: '<caller> calls',
        roles: [
          buildMap({
            concept: 'function',
            id: 'caller',
          }),
        ],
        with: [],
      }),
    );

    // Assert
    expect(readMeanings(built.findings)).toStrictEqual([
      [
        FindingCode.ExtraField,
        'calls',
        'colour',
      ],
    ]);
  });
});

describe('buildParameter', () => {
  it.each<{
    readonly condition: string;
    readonly fields: Readonly<Record<string, YamlValue>>;
    readonly tighten: Tighten;
    readonly type: ParameterType | undefined;
  }>([
    {
      condition: 'when it is a number that tightens lower',
      fields: {
        default: 400,
        id: 'max-lines',
        tighten: 'lower',
        type: 'number',
      },
      tighten: Tighten.Lower,
      type: ParameterType.Number,
    },
    {
      condition: 'when it is a list that tightens to a subset',
      fields: {
        default: 400,
        id: 'max-lines',
        tighten: 'subset',
        type: 'list',
      },
      tighten: Tighten.Subset,
      type: ParameterType.List,
    },
    {
      condition: 'when it is a text that does not tighten',
      fields: {
        default: 400,
        id: 'max-lines',
        tighten: undefined,
        type: 'text',
      },
      tighten: Tighten.Unordered,
      type: ParameterType.Text,
    },
  ])('should build a parameter $condition', ({ fields, tighten, type }) => {
    // Act
    const built = buildParameter(buildEntry('max-lines', fields));

    // Assert
    expect(built).toStrictEqual({
      findings: [],
      record: {
        fallback: 400,
        id: 'max-lines',
        place,
        tighten,
        type,
      },
    });
  });

  it('should find a tightening its type does not allow', () => {
    // Act
    const built = buildParameter(
      buildEntry('style', {
        default: 'camel',
        id: 'style',
        tighten: 'higher',
        type: 'text',
      }),
    );

    // Assert
    expect([
      built.findings.map((finding) => [
        finding.code,
        finding.subject,
        finding.detail,
      ]),
      built.record.tighten,
    ]).toStrictEqual([
      [
        [
          FindingCode.BadValue,
          'style',
          [
            FindingReason.TightenOnType,
            'tighten',
            Tighten.Higher,
            ParameterType.Text,
          ],
        ],
      ],
      Tighten.Higher,
    ]);
  });

  it('should find a type and a tightening it does not know', () => {
    // Act
    const built = buildParameter(
      buildEntry('style', {
        default: undefined,
        id: 'style',
        tighten: 'tighter',
        type: 'colour',
      }),
    );

    // Assert
    expect(readMeanings(built.findings)).toStrictEqual([
      [
        FindingCode.BadValue,
        'style',
        FindingReason.ValueNotAllowed,
        'type',
        'colour',
      ],
      [
        FindingCode.BadValue,
        'style',
        FindingReason.ValueNotAllowed,
        'tighten',
        'tighter',
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly fields: Readonly<Record<string, YamlValue>>;
    readonly found: readonly (readonly string[])[];
  }>([
    {
      condition: 'when it does not know the type of a known tightening',
      fields: {
        default: 'camel',
        id: 'style',
        tighten: 'lower',
        type: 'colour',
      },
      found: [
        [
          FindingCode.BadValue,
          'style',
          FindingReason.ValueNotAllowed,
          'type',
          'colour',
        ],
      ],
    },
    {
      condition: 'when it does not know the tightening of a known type',
      fields: {
        default: 'camel',
        id: 'style',
        tighten: 'tighter',
        type: 'text',
      },
      found: [
        [
          FindingCode.BadValue,
          'style',
          FindingReason.ValueNotAllowed,
          'tighten',
          'tighter',
        ],
      ],
    },
  ])('should find only the value it does not know $condition', ({ fields, found }) => {
    // Act
    const built = buildParameter(buildEntry('style', fields));

    // Assert
    expect(readMeanings(built.findings)).toStrictEqual(found);
  });

  it('should read a type it does not know as none and such a tightening as unordered', () => {
    // Act
    const built = buildParameter(
      buildEntry('style', {
        default: undefined,
        id: 'style',
        tighten: 'tighter',
        type: 'colour',
      }),
    );

    // Assert
    expect(built.record).toStrictEqual({
      fallback: undefined,
      id: 'style',
      place,
      tighten: Tighten.Unordered,
      type: undefined,
    });
  });
});
