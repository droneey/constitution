import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { createRecordFinding, Fields } from '../fields.value-object';
import { MarkerForm } from '../record-shape.value-object';

const SUBJECT = 'spoon.path';

describe('createRecordFinding', () => {
  it('should find a law of the records family on its subject', () => {
    // Act
    const finding = createRecordFinding(FindingCode.ExtraField, SUBJECT, [
      'colour',
    ]);

    // Assert
    expect(finding).toStrictEqual({
      code: FindingCode.ExtraField,
      detail: [
        'colour',
      ],
      family: LawFamily.Records,
      subject: SUBJECT,
    });
  });
});

describe('Fields.findMarkerForm', () => {
  it.each<{
    readonly condition: string;
    readonly fields: Fields;
    readonly form: MarkerForm | undefined;
  }>([
    {
      condition: 'the marker writes one form',
      fields: buildMap({
        id: 'spoon',
        regex: 'spoon',
      }),
      form: MarkerForm.Regex,
    },
    {
      condition: 'the marker writes no form',
      fields: buildMap({
        id: 'spoon',
      }),
      form: undefined,
    },
    {
      condition: 'the marker writes two forms',
      fields: buildMap({
        event: 'stir',
        glob: [
          '*.spoon',
        ],
      }),
      form: undefined,
    },
  ])('should find the form $form when $condition', ({ fields, form }) => {
    // Act
    const found = Fields.findMarkerForm(fields);

    // Assert
    expect(found).toBe(form);
  });
});

describe('Fields.checkHasExactly', () => {
  it.each<{
    readonly condition: string;
    readonly fields: Fields;
    readonly isExact: boolean;
  }>([
    {
      condition: 'the map holds just the keys',
      fields: buildMap({
        concept: 'spoon',
        role: 'tool',
      }),
      isExact: true,
    },
    {
      condition: 'the map lacks a key',
      fields: buildMap({
        concept: 'spoon',
      }),
      isExact: false,
    },
    {
      condition: 'the map holds another key in place of one',
      fields: buildMap({
        colour: 'red',
        concept: 'spoon',
      }),
      isExact: false,
    },
    {
      condition: 'the map holds another key besides',
      fields: buildMap({
        colour: 'red',
        concept: 'spoon',
        role: 'tool',
      }),
      isExact: false,
    },
  ])('should hold the map exact: $isExact when $condition', ({ fields, isExact }) => {
    // Act
    const answer = Fields.checkHasExactly(fields, [
      'concept',
      'role',
    ]);

    // Assert
    expect(answer).toBe(isExact);
  });
});
