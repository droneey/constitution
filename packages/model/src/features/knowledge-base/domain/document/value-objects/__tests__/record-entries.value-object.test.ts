import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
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
  where: 'core/_code/markers.yaml',
};

describe('listRecordEntries', () => {
  it('should list no entry and no finding when the file holds nothing', () => {
    // Act
    const listed = listRecordEntries(undefined, at);

    // Assert
    expect(listed).toStrictEqual({
      entries: [],
      findings: [],
    });
  });

  it('should find a file that holds no list, naming what it holds', () => {
    // Act
    const listed = listRecordEntries(buildMap({}), at);

    // Assert
    expect(listed).toStrictEqual({
      entries: [],
      findings: [
        {
          code: FindingCode.NotList,
          detail: [
            YamlKind.Map,
          ],
          family: LawFamily.Records,
          subject: 'core/_code/markers.yaml',
        },
      ],
    });
  });

  it('should keep each record of the list by its position, and find each member that is no record', () => {
    // Arrange
    const record = buildMap({
      id: 'spoon.path',
    });

    // Act
    const listed = listRecordEntries(
      [
        record,
        'spoon',
      ],
      at,
    );

    // Assert
    expect({
      entries: listed.entries,
      findings: listed.findings.map((finding) => [
        finding.code,
        finding.subject,
        ...finding.detail,
      ]),
    }).toStrictEqual({
      entries: [
        {
          fields: record,
          place,
          where: 'core/_code/markers.yaml#1',
        },
      ],
      findings: [
        [
          FindingCode.NotRecord,
          'core/_code/markers.yaml#2',
          YamlKind.Text,
        ],
      ],
    });
  });
});

describe('keepById', () => {
  it('should keep the first entry of each id, finding an entry with no id and a repeated id', () => {
    // Arrange
    const fields = buildMap({});

    // Act
    const kept = keepById([
      {
        fields,
        id: 'spoon',
        place,
        where: 'm#1',
      },
      {
        fields,
        id: 3,
        place,
        where: 'm#2',
      },
      {
        fields,
        id: 'spoon',
        place,
        where: 'm#3',
      },
    ]);

    // Assert
    expect({
      findings: kept.findings.map((finding) => [
        finding.code,
        finding.subject,
        ...finding.detail,
      ]),
      kept: kept.kept,
    }).toStrictEqual({
      findings: [
        [
          FindingCode.MissingField,
          'm#2',
          'id',
        ],
        [
          FindingCode.DuplicateId,
          'spoon',
          'm#3',
        ],
      ],
      kept: [
        {
          fields,
          id: 'spoon',
          place,
          where: 'm#1',
        },
      ],
    });
  });
});
