import { describe, expect, it } from 'bun:test';

import { Level } from '../../../rule/value-objects';
import { createBookContents } from '../book-contents.value-object';
import { BookValues } from '../book-values.value-object';
import type { Reference } from '../contents.value-object';
import { RecordKind, ReferenceVia } from '../contents.value-object';
import { buildMarker, contentsBook } from './book-contents.fixtures';
import { buildRecords } from './contents.fixtures';

const values = BookValues.create(contentsBook);

const askedReference = {
  from: {
    id: 'keep-it',
    kind: RecordKind.Rule,
  },
  to: {
    id: 'module',
    kind: RecordKind.Concept,
  },
  via: ReferenceVia.Uses,
};

const writeReference = ({ from, to, via }: Reference): string =>
  `${from.kind}:${from.id} ${via} ${to.kind}:${to.id}`;

describe('createBookContents', () => {
  it('should key every record of the book by its kind and id', () => {
    // Act
    const contents = createBookContents(contentsBook, {
      references: [],
      values,
    });

    // Assert
    expect([
      ...contents.records.keys(),
    ]).toStrictEqual([
      'chapter:core',
      'chapter:react',
      'chapter:next',
      'concept:artefact',
      'concept:code',
      'concept:feature',
      'concept:module',
      'concept:layer',
      'fact-type:code-calls-code',
      'parameter:ext',
      'parameter:width',
      'parameter:words',
      'parameter:folder',
      'parameter:pad',
      'marker:module.folder',
      'marker:feature.folder',
      'marker:layer.words',
      'marker:code.regex',
      'marker:code.tree',
      'marker:code.event',
      'marker:artefact.none',
      'rule:keep-it',
      'rule:name-it',
      'rule:say-it',
    ]);
  });

  it('should place a record in its book, home and slice, with the chapters it is read with', () => {
    // Act
    const { records } = createBookContents(contentsBook, {
      references: [],
      values,
    });

    // Assert
    expect([
      records.get('marker:module.folder'),
      records.get('rule:keep-it'),
      records.get('chapter:react'),
    ]).toStrictEqual([
      ...buildRecords(
        {
          home: 'core',
          id: 'module.folder',
          kind: RecordKind.Marker,
          with: [
            'react',
            'ghost',
          ],
        },
        {
          home: 'core',
          id: 'keep-it',
          slice: '_code',
          with: [
            'react',
          ],
        },
        {
          home: 'react',
          id: 'react',
          kind: RecordKind.Chapter,
        },
      ).values(),
    ]);
  });

  it('should list every reference the records write, then the references asked with', () => {
    // Act
    const contents = createBookContents(contentsBook, {
      references: [
        askedReference,
      ],
      values,
    });

    // Assert
    expect(contents.references.map(writeReference)).toStrictEqual([
      'chapter:core sets parameter:ext',
      'chapter:core sets parameter:shape',
      'chapter:react requires chapter:next',
      'chapter:react sets parameter:ext',
      'chapter:react in concept:code',
      'chapter:react sets parameter:folder',
      'concept:code kind_of concept:artefact',
      'concept:feature kind_of concept:artefact',
      'concept:module part_of concept:feature',
      'concept:module kind_of concept:code',
      'concept:layer kind_of concept:artefact',
      'fact-type:code-calls-code with chapter:react',
      'fact-type:code-calls-code role concept:code',
      'fact-type:code-calls-code role concept:code',
      'marker:module.folder concept concept:module',
      'marker:module.folder with chapter:react',
      'marker:module.folder with chapter:ghost',
      'marker:module.folder pattern parameter:folder',
      'marker:feature.folder concept concept:feature',
      'marker:layer.words concept concept:layer',
      'marker:layer.words reference concept:feature',
      'marker:layer.words pattern parameter:words',
      'marker:code.regex concept concept:code',
      'marker:code.regex host concept:module',
      'marker:code.regex pattern parameter:ext',
      'marker:code.tree concept concept:code',
      'marker:code.tree pattern parameter:width',
      'marker:code.event concept concept:code',
      'marker:code.event pattern parameter:ext',
      'marker:artefact.none concept concept:artefact',
      'rule:keep-it with chapter:react',
      'rule:keep-it fact_type fact-type:code-calls-code',
      'rule:keep-it about concept:code',
      'rule:keep-it statement parameter:width',
      'rule:name-it fact_type fact-type:code-calls-code',
      'rule:name-it about concept:module',
      'rule:name-it tightens rule:keep-it',
      'rule:keep-it uses concept:module',
    ]);
  });

  it('should refer from a marker that writes no concept to no concept', () => {
    // Arrange
    const read = {
      ...contentsBook,
      chapters: [],
      concepts: [],
      factTypes: [],
      markers: [
        {
          ...buildMarker('feature.folder'),
          concept: undefined,
        },
      ],
      parameters: [],
      rules: [],
    };

    // Act
    const contents = createBookContents(read, {
      references: [],
      values,
    });

    // Assert
    expect(contents.references).toStrictEqual([]);
  });

  it("should hold each rule's facts: its subject, fact type, level, parameters, role and what it tightens", () => {
    // Act
    const contents = createBookContents(contentsBook, {
      references: [],
      values,
    });

    // Assert
    expect(contents.rules).toStrictEqual(
      new Map(
        Object.entries({
          'keep-it': {
            about: 'code',
            factType: 'code-calls-code',
            level: Level.Must,
            parameters: new Set([
              'width',
            ]),
            role: 'caller',
            rolePosition: 0,
            tightens: new Set(),
          },
          'name-it': {
            about: 'module',
            factType: 'code-calls-code',
            level: Level.Should,
            parameters: new Set(),
            role: 'callee',
            rolePosition: 1,
            tightens: new Set([
              'keep-it',
            ]),
          },
          'say-it': {
            about: undefined,
            factType: undefined,
            level: Level.Should,
            parameters: new Set(),
            role: undefined,
            rolePosition: undefined,
            tightens: new Set(),
          },
        }),
      ),
    );
  });

  it("should carry the book's values", () => {
    // Act
    const contents = createBookContents(contentsBook, {
      references: [],
      values,
    });

    // Assert
    expect(contents.shelf).toBe(values.shelf);
  });
});
