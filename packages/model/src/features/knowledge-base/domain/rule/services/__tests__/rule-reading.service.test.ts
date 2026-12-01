import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import type { Place } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { RuleFileParts } from '../../value-objects';
import { Level } from '../../value-objects';
import { buildRule } from '../rule-reading.service';

const place: Place = {
  chapter: ChapterId.create('python'),
  slice: '_code',
};

const parts: RuleFileParts = {
  examples: '```text\nkept\n```',
  frontMatter: 'level: must',
  problems: [],
  statement: 'Keep it.',
  why: 'It is kept.',
};

describe('buildRule', () => {
  it('should build a rule from its fields and its parts', () => {
    // Arrange
    const fields = buildMap({
      about: buildMap({
        concept: 'spoon',
        role: 'tool',
      }),
      'fact-type': 'holds',
      level: 'must',
      tightens: 'keep-all',
      with: [
        'web',
      ],
    });

    // Act
    const built = buildRule(
      {
        fields,
        id: 'keep-it',
        place,
        where: 'python/_code/rules/keep-it.md',
      },
      parts,
    );

    // Assert
    expect(built).toStrictEqual({
      findings: [],
      record: {
        about: {
          concept: 'spoon',
          role: 'tool',
        },
        examples: '```text\nkept\n```',
        factType: 'holds',
        id: 'keep-it',
        level: Level.Must,
        place,
        statement: 'Keep it.',
        tightens: 'keep-all',
        why: 'It is kept.',
        with: [
          'web',
        ],
      },
    });
  });

  it('should read an unknown level as none and find it, and an about it lacks as none', () => {
    // Arrange
    const fields = buildMap({
      'fact-type': 'holds',
      level: 'may',
      tightens: undefined,
      with: [],
    });

    // Act
    const built = buildRule(
      {
        fields,
        id: 'keep-it',
        place,
        where: 'python/_code/rules/keep-it.md',
      },
      parts,
    );

    // Assert
    expect({
      about: built.record.about,
      findings: built.findings.map((finding) => [
        finding.code,
        ...finding.detail,
      ]),
      level: built.record.level,
      tightens: built.record.tightens,
    }).toStrictEqual({
      about: {
        concept: undefined,
        role: undefined,
      },
      findings: [
        [
          FindingCode.BadValue,
          FindingReason.ValueNotAllowed,
          'level',
          'may',
        ],
        [
          FindingCode.MissingField,
          'about',
        ],
      ],
      level: undefined,
      tightens: undefined,
    });
  });
});
