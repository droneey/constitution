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
  it.each<{
    readonly condition: string;
    readonly distinct: readonly Finding[];
    readonly findings: readonly Finding[];
  }>([
    {
      condition: 'a law gives one finding twice',
      distinct: [
        unknownFile,
      ],
      findings: [
        unknownFile,
        {
          code: FindingCode.UnknownFile,
          detail: [],
          family: LawFamily.Books,
          subject: 'core/notes.txt',
        },
      ],
    },
    {
      condition: 'two findings differ only in their detail',
      distinct: [
        unknownFile,
        {
          ...unknownFile,
          detail: [
            'a note',
          ],
        },
      ],
      findings: [
        unknownFile,
        {
          ...unknownFile,
          detail: [
            'a note',
          ],
        },
      ],
    },
    {
      condition: 'two findings differ only in their family',
      distinct: [
        unknownFile,
        {
          ...unknownFile,
          family: LawFamily.Scope,
        },
      ],
      findings: [
        unknownFile,
        {
          ...unknownFile,
          family: LawFamily.Scope,
        },
      ],
    },
  ])(
    'should keep the first of each finding, in order, when $condition',
    ({ distinct, findings }) => {
      // Act
      const listed = listDistinctFindings(findings);

      // Assert
      expect(listed).toStrictEqual(distinct);
    },
  );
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
