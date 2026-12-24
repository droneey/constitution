import { describe, expect, it } from 'bun:test';

import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { Place } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { keepById, listRecordEntries } from '../record-entries.value-object';
import { YamlKind } from '../yaml-value.value-object';

const place: Place = {
  chapter: ChapterId.create('core'),
  slice: '_code',
};

const at = {
  place,
  where: 'm',
};

const fields = new Map([
  [
    'id',
    'spoon.path',
  ],
]);

const buildFound = (code: FindingCode, subject: string, detail: string): Finding =>
  prepareFinding(LawFamily.Records, code)(subject, detail);

describe('listRecordEntries', () => {
  it.each([
    {
      condition: 'the file holds nothing',
      findings: [],
      raw: undefined,
    },
    {
      condition: 'the file holds no list, which a finding names',
      findings: [
        buildFound(FindingCode.NotList, 'm', YamlKind.Map),
      ],
      raw: fields,
    },
  ])('should list no entry when $condition', ({ findings, raw }) => {
    // Act
    const listed = listRecordEntries(raw, at);

    // Assert
    expect(listed).toStrictEqual({
      entries: [],
      findings,
    });
  });

  it('should keep each record of the list by its position, and find each member that is no record', () => {
    // Act
    const listed = listRecordEntries(
      [
        fields,
        'spoon',
      ],
      at,
    );

    // Assert
    expect(listed).toStrictEqual({
      entries: [
        {
          fields,
          place,
          where: 'm#1',
        },
      ],
      findings: [
        buildFound(FindingCode.NotRecord, 'm#2', YamlKind.Text),
      ],
    });
  });
});

describe('keepById', () => {
  it('should keep the first entry of each id, finding an entry with no id and a repeated id', () => {
    // Arrange
    const first = {
      fields,
      id: 'spoon',
      place,
      where: 'm#1',
    };

    // Act
    const kept = keepById([
      first,
      {
        ...first,
        id: 3,
        where: 'm#2',
      },
      {
        ...first,
        where: 'm#3',
      },
    ]);

    // Assert
    expect(kept).toStrictEqual({
      findings: [
        buildFound(FindingCode.MissingField, 'm#2', 'id'),
        buildFound(FindingCode.DuplicateId, 'spoon', 'm#3'),
      ],
      kept: [
        first,
      ],
    });
  });
});
