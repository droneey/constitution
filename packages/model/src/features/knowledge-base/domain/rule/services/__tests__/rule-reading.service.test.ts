import { describe, expect, it } from 'bun:test';

import type { Built } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { Place } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { RuleRecord } from '../../value-objects';
import { Level } from '../../value-objects';
import { buildRule } from '../rule-reading.service';

const place: Place = {
  chapter: ChapterId.create('python'),
  slice: '_code',
};

const buildFrom = (fields: string): Built<RuleRecord> =>
  buildRule(
    {
      fields: readYamlMap(fields),
      id: 'keep-it',
      place,
      where: 'python/_code/rules/keep-it.md',
    },
    {
      examples: '```text\nkept\n```',
      frontMatter: 'level: must',
      problems: [],
      statement: 'Keep it.',
      why: 'It is kept.',
    },
  );

describe('buildRule', () => {
  it('should build a rule from its fields and its parts', () => {
    // Act
    const built = buildFrom(
      '{ about: { concept: spoon, role: tool }, fact-type: holds, level: must, tightens: keep-all, with: [web] }',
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
    // Act
    const { findings, record } = buildFrom(
      '{ fact-type: holds, level: may, tightens: ~, with: [] }',
    );

    // Assert
    expect({
      about: record.about,
      findings,
      level: record.level,
      tightens: record.tightens,
    }).toStrictEqual({
      about: {
        concept: undefined,
        role: undefined,
      },
      findings: [
        prepareFinding(LawFamily.Records, FindingCode.BadValue)(
          'keep-it',
          FindingReason.ValueNotAllowed,
          'level',
          'may',
        ),
        prepareFinding(LawFamily.Records, FindingCode.MissingField)('keep-it', 'about'),
      ],
      level: undefined,
      tightens: undefined,
    });
  });
});
