// Why: sets aside spec-found-from-its-units-path:
// a proof reads the repository's reference pages, so it lives in tests/proofs,
// which test:proofs runs.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import {
  DECLARATION_OPTIONAL_FIELDS,
  fieldsOfForm,
  fieldsOfShape,
  MARKER_FORMS,
  RecordField,
  RecordShape,
} from '../../src/features/knowledge-base/domain/document/value-objects/record-shape.value-object';

const referenceFolder = join(import.meta.dir, '../../../../docs/reference');

const listNames = (cell: string): readonly string[] =>
  [
    ...cell.matchAll(/`([^`]+)`/g),
  ].map(([, name = '']) => name);

// Why: the first table under a heading, its rows as cells, with no parser of Markdown to depend on.
const readTable = (page: string, heading: string): readonly (readonly string[])[] => {
  const [, section = ''] = `\n${readFileSync(join(referenceFolder, page), 'utf8')}`.split(
    `\n${heading}\n`,
  );
  const [table = ''] = /(?:^\|.*\n)+/m.exec(section) ?? [];

  return table
    .split('\n')
    .slice(2, -1)
    .map((row) => row.split('|').slice(1, -1));
};

const listColumn = (page: string, heading: string): readonly string[] =>
  readTable(page, heading).flatMap(([names = '']) => listNames(names));

const listRecordFields = (record: string): readonly string[] =>
  readTable('book.md', '## vocabulary.yaml')
    .filter(([, name = '']) => name.trim() === record)
    .flatMap(([, , fields = '']) => listNames(fields));

describe('the tables of the reference', () => {
  it.each([
    {
      fields: [
        ...fieldsOfShape[RecordShape.Declaration],
        ...DECLARATION_OPTIONAL_FIELDS,
      ],
      names: listColumn('declaration.md', '# Declaration'),
      record: 'a declaration',
    },
    {
      fields: fieldsOfShape[RecordShape.Book],
      names: listColumn('book.md', '## book.yaml'),
      record: 'a book',
    },
    {
      fields: fieldsOfShape[RecordShape.Chapter],
      names: listColumn('book.md', '## chapter.yaml'),
      record: 'a chapter',
    },
    {
      fields: fieldsOfShape[RecordShape.Vocabulary],
      names: listColumn('book.md', '## vocabulary.yaml'),
      record: 'a vocabulary',
    },
    {
      fields: fieldsOfShape[RecordShape.Concept],
      names: listRecordFields('concept'),
      record: 'a concept',
    },
    {
      fields: fieldsOfShape[RecordShape.FactType],
      names: listRecordFields('fact type'),
      record: 'a fact type',
    },
    {
      fields: fieldsOfShape[RecordShape.Parameter],
      names: listRecordFields('rule parameter'),
      record: 'a parameter',
    },
    {
      fields: [
        ...new Set([
          ...fieldsOfShape[RecordShape.Marker],
          RecordField.With,
          ...Object.values(fieldsOfForm).flat(),
        ]),
      ],
      names: listColumn('book.md', '## markers.yaml'),
      record: 'a marker',
    },
    {
      fields: MARKER_FORMS,
      names: listColumn('book.md', '### Forms'),
      record: 'the forms of a marker',
    },
    {
      fields: fieldsOfShape[RecordShape.Rule],
      names: listColumn('book.md', '## rules/'),
      record: 'a rule',
    },
  ])('should name every field the model reads, and no other, of $record', ({ fields, names }) => {
    // Act
    const sorted = names.toSorted();

    // Assert
    expect(sorted).toStrictEqual(fields.toSorted());
  });
});
