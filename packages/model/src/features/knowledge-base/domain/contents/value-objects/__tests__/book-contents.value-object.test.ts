import { describe, expect, it } from 'bun:test';

import { Level } from '../../../rule/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { createBookContents } from '../book-contents.value-object';
import { BookValues } from '../book-values.value-object';
import { RecordKind, ReferenceVia } from '../contents.value-object';
import { buildMarker, contentsBook } from './book-contents.fixtures';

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
    const contents = createBookContents(contentsBook, {
      references: [],
      values,
    });

    // Assert
    expect([
      contents.records.get('marker:module.folder'),
      contents.records.get('rule:keep-it'),
    ]).toStrictEqual([
      {
        key: {
          id: 'module.folder',
          kind: RecordKind.Marker,
        },
        placed: {
          book: buildBookId('std'),
          home: ChapterId.create('core'),
          ruleConditions: new Set(),
          slice: undefined,
          with: new Set([
            ChapterId.create('react'),
            ChapterId.create('ghost'),
          ]),
        },
      },
      {
        key: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        placed: {
          book: buildBookId('std'),
          home: ChapterId.create('core'),
          ruleConditions: new Set(),
          slice: '_code',
          with: new Set([
            ChapterId.create('react'),
          ]),
        },
      },
    ]);
  });

  it('should place a chapter at its own home, read with no other chapter', () => {
    // Act
    const contents = createBookContents(contentsBook, {
      references: [],
      values,
    });

    // Assert
    expect(contents.records.get('chapter:react')).toStrictEqual({
      key: {
        id: 'react',
        kind: RecordKind.Chapter,
      },
      placed: {
        book: buildBookId('std'),
        home: ChapterId.create('react'),
        ruleConditions: new Set(),
        slice: undefined,
        with: new Set(),
      },
    });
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
    expect(contents.references).toStrictEqual([
      {
        from: {
          id: 'core',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'ext',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Sets,
      },
      {
        from: {
          id: 'core',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'shape',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Sets,
      },
      {
        from: {
          id: 'react',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'next',
          kind: RecordKind.Chapter,
        },
        via: ReferenceVia.Requires,
      },
      {
        from: {
          id: 'react',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'ext',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Sets,
      },
      {
        from: {
          id: 'react',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.In,
      },
      {
        from: {
          id: 'react',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'folder',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Sets,
      },
      {
        from: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        to: {
          id: 'artefact',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.KindOf,
      },
      {
        from: {
          id: 'feature',
          kind: RecordKind.Concept,
        },
        to: {
          id: 'artefact',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.KindOf,
      },
      {
        from: {
          id: 'module',
          kind: RecordKind.Concept,
        },
        to: {
          id: 'feature',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.PartOf,
      },
      {
        from: {
          id: 'module',
          kind: RecordKind.Concept,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.KindOf,
      },
      {
        from: {
          id: 'layer',
          kind: RecordKind.Concept,
        },
        to: {
          id: 'artefact',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.KindOf,
      },
      {
        from: {
          id: 'code-calls-code',
          kind: RecordKind.FactType,
        },
        to: {
          id: 'react',
          kind: RecordKind.Chapter,
        },
        via: ReferenceVia.With,
      },
      {
        from: {
          id: 'code-calls-code',
          kind: RecordKind.FactType,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Role,
      },
      {
        from: {
          id: 'code-calls-code',
          kind: RecordKind.FactType,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Role,
      },
      {
        from: {
          id: 'module.folder',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'module',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Concept,
      },
      {
        from: {
          id: 'module.folder',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'react',
          kind: RecordKind.Chapter,
        },
        via: ReferenceVia.With,
      },
      {
        from: {
          id: 'module.folder',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'ghost',
          kind: RecordKind.Chapter,
        },
        via: ReferenceVia.With,
      },
      {
        from: {
          id: 'module.folder',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'folder',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Pattern,
      },
      {
        from: {
          id: 'feature.folder',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'feature',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Concept,
      },
      {
        from: {
          id: 'layer.words',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'layer',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Concept,
      },
      {
        from: {
          id: 'layer.words',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'feature',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Reference,
      },
      {
        from: {
          id: 'layer.words',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'words',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Pattern,
      },
      {
        from: {
          id: 'code.regex',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Concept,
      },
      {
        from: {
          id: 'code.regex',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'module',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Host,
      },
      {
        from: {
          id: 'code.regex',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'ext',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Pattern,
      },
      {
        from: {
          id: 'code.tree',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Concept,
      },
      {
        from: {
          id: 'code.tree',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'width',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Pattern,
      },
      {
        from: {
          id: 'code.event',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Concept,
      },
      {
        from: {
          id: 'code.event',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'ext',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Pattern,
      },
      {
        from: {
          id: 'artefact.none',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'artefact',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Concept,
      },
      {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'react',
          kind: RecordKind.Chapter,
        },
        via: ReferenceVia.With,
      },
      {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'code-calls-code',
          kind: RecordKind.FactType,
        },
        via: ReferenceVia.FactType,
      },
      {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.About,
      },
      {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'width',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Statement,
      },
      {
        from: {
          id: 'name-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'code-calls-code',
          kind: RecordKind.FactType,
        },
        via: ReferenceVia.FactType,
      },
      {
        from: {
          id: 'name-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'module',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.About,
      },
      {
        from: {
          id: 'name-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        via: ReferenceVia.Tightens,
      },
      askedReference,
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
      new Map([
        [
          'keep-it',
          {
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
        ],
        [
          'name-it',
          {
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
        ],
        [
          'say-it',
          {
            about: undefined,
            factType: undefined,
            level: Level.Should,
            parameters: new Set(),
            role: undefined,
            rolePosition: undefined,
            tightens: new Set(),
          },
        ],
      ]),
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
