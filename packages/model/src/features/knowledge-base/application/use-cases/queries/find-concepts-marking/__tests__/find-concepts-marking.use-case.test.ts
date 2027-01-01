import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import { MarkingStatus, SubjectKind } from '../../../../../domain/marker/services';
import { Level } from '../../../../../domain/rule/value-objects';
import { ChapterId } from '../../../../../domain/shelf/value-objects';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  buildRefusal,
  markLibrary,
  unreadableDeclaration,
} from '../../../__tests__/books.fixtures';
import { InputProblemCode, InputStatus } from '../../../shared/parsed-input';
import { createFindConceptsMarking, parseMarkingQuestion } from '../find-concepts-marking.use-case';

const findConceptsMarking = createFindConceptsMarking({
  ...markLibrary.ports,
  syntaxTrees: createSyntaxTreesFake([
    {
      grammar: 'mark/python',
      marks: new Map([
        [
          '(comment)',
          new Set([
            '# a',
          ]),
        ],
      ]),
      syntaxErrors: new Map(),
    },
  ]),
});

const markers = [
  'mark/code.header',
  'mark/code.py',
];

const bringPython = (book: BookFiles): BookFiles => ({
  ...book,
  grammars: [
    {
      path: 'grammars/python.wasm',
      wasm: new Uint8Array(),
    },
  ],
});

const PYTHON_FILE = {
  kind: SubjectKind.Path,
  path: 'src/a.py',
  text: '# a',
} as const;

const question = {
  declaration: buildDeclaration('python'),
  library: [
    bringPython(buildBook('mark', markLibrary)),
  ],
};

describe('createFindConceptsMarking', () => {
  it('should refuse a declaration whose text it cannot read, never answering that nothing marks the file', () => {
    // Act
    const answer = findConceptsMarking({
      ...question,
      declaration: unreadableDeclaration,
      subject: PYTHON_FILE,
    });

    // Assert
    expect(answer).toStrictEqual(
      buildRefusal('declaration', InputProblemCode.DeclarationUnreadable),
    );
  });

  it.each([
    {
      condition: 'its books by their ids',
      named: question,
    },
    {
      condition: 'its books by their paths',
      named: {
        declaration: buildDeclaration('python-at'),
        library: [
          bringPython(buildBookAt('mark', markLibrary)),
        ],
      },
    },
  ])(
    "should mark a file by its text through the port's syntax trees, naming $condition",
    ({ named }) => {
      // Act
      const marking = findConceptsMarking({
        ...named,
        subject: PYTHON_FILE,
      });

      // Assert
      expect(marking).toStrictEqual({
        concepts: [
          {
            concept: 'mark/artefact',
            markers,
          },
          {
            concept: 'mark/code',
            markers,
          },
        ],
        rules: [
          {
            about: 'mark/artefact',
            level: Level.Should,
            rule: 'mark/artefact-owned',
          },
          {
            about: 'mark/code',
            level: Level.Must,
            rule: 'mark/code-kept',
          },
        ],
        status: MarkingStatus.Marked,
      });
    },
  );
});

describe('parseMarkingQuestion', () => {
  it.each([
    {
      condition: 'a file',
      subject: {
        kind: SubjectKind.Path,
        path: 'src/a.py',
        text: undefined,
      } as const,
    },
    {
      condition: "an event, its chapter's id read",
      subject: {
        chapter: ChapterId.create('tool'),
        kind: SubjectKind.Event,
        name: 'Stop',
      } as const,
    },
  ])('should parse a question of $condition', ({ subject }) => {
    // Act
    const parsed = parseMarkingQuestion({
      ...question,
      subject,
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        ...question,
        subject,
      },
      status: InputStatus.Parsed,
    });
  });

  it("should refuse an event whose chapter's id is empty", () => {
    // Act
    const parsed = parseMarkingQuestion({
      ...question,
      subject: {
        chapter: '',
        kind: SubjectKind.Event,
        name: 'Stop',
      },
    });

    // Assert
    expect(parsed).toStrictEqual(buildRefusal('subject.chapter', InputProblemCode.EmptyChapterId));
  });
});
