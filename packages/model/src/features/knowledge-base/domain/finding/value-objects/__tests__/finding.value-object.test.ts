import { describe, expect, it } from 'bun:test';

import type { Finding } from '../finding.value-object';
import {
  createFinding,
  FindingCode,
  LawFamily,
  listDistinctFindings,
  writeFindingId,
} from '../finding.value-object';

const unknownFile: Finding = {
  code: FindingCode.UnknownFile,
  detail: [],
  family: LawFamily.Books,
  subject: 'core/notes.txt',
};

describe('createFinding', () => {
  it('should find a law of the family given on the subject, with its detail', () => {
    // Act
    const finding = createFinding(LawFamily.Records, FindingCode.ExtraField, {
      detail: [
        'colour',
      ],
      subject: 'spoon.path',
    });

    // Assert
    expect(finding).toStrictEqual({
      code: FindingCode.ExtraField,
      detail: [
        'colour',
      ],
      family: LawFamily.Records,
      subject: 'spoon.path',
    });
  });
});

describe('listDistinctFindings', () => {
  it('should list each finding once, in the order they first came, when a law gives one twice', () => {
    // Arrange
    const other = {
      ...unknownFile,
      subject: 'fork',
    };

    // Act
    const listed = listDistinctFindings([
      unknownFile,
      other,
      {
        ...unknownFile,
      },
    ]);

    // Assert
    expect(listed).toStrictEqual([
      unknownFile,
      other,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly other: Partial<Finding>;
  }>([
    {
      condition: 'their detail',
      other: {
        detail: [
          'a note',
        ],
      },
    },
    {
      condition: 'their family',
      other: {
        family: LawFamily.Scope,
      },
    },
  ])('should keep two findings when they differ only in $condition', ({ other }) => {
    // Arrange
    const findings = [
      unknownFile,
      {
        ...unknownFile,
        ...other,
      },
    ];

    // Act
    const listed = listDistinctFindings(findings);

    // Assert
    expect(listed).toStrictEqual(findings);
  });
});

describe('writeFindingId', () => {
  it.each<{
    readonly condition: string;
    readonly id: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'the id is written',
      id: 'spoon',
      text: 'spoon',
    },
    {
      condition: 'the id is left unwritten',
      id: undefined,
      text: '',
    },
  ])('should write the id as $text when $condition', ({ id, text }) => {
    // Act
    const written = writeFindingId(id);

    // Assert
    expect(written).toBe(text);
  });
});
