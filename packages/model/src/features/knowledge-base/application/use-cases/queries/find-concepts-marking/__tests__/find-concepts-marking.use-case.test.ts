import { describe, expect, it } from 'bun:test';

import { MarkingStatus, SubjectKind } from '../../../../../domain/marker/services';
import { Level } from '../../../../../domain/rule/value-objects';
import { ChapterId } from '../../../../../domain/shelf/value-objects';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import { bookIn, declarationOf, markLibrary } from '../../../__tests__/books.fixtures';
import { InputProblemCode } from '../../../shared/parse-chapters';
import { createFindConceptsMarking, parseMarkingQuestion } from '../find-concepts-marking.use-case';

const findConceptsMarking = createFindConceptsMarking({
  ...markLibrary.ports,
  syntaxTrees: createSyntaxTreesFake([
    {
      grammar: 'python',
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

const question = {
  declaration: declarationOf('python'),
  library: [
    bookIn(markLibrary, 'mark'),
  ],
};

describe('createFindConceptsMarking', () => {
  it('should refuse a declaration whose text it cannot read, never answering that nothing marks the file', () => {
    // Act
    const answer = findConceptsMarking({
      ...question,
      declaration: {
        name: 'constitution.yaml',
        text: 'books: [mark/_code',
      },
      subject: {
        kind: SubjectKind.Path,
        path: 'src/a.py',
        text: '# a',
      },
    });

    // Assert
    expect(answer).toStrictEqual({
      isParsed: false,
      problems: [
        {
          path: 'declaration',
          problem: InputProblemCode.DeclarationUnreadable,
        },
      ],
    });
  });

  it("should mark a file by its text through the port's syntax trees", () => {
    // Act
    const marking = findConceptsMarking({
      ...question,
      subject: {
        kind: SubjectKind.Path,
        path: 'src/a.py',
        text: '# a',
      },
    });

    // Assert
    expect(marking).toStrictEqual({
      concepts: [
        {
          concept: 'mark/artefact',
          markers: [
            'mark/code.header',
            'mark/code.py',
          ],
        },
        {
          concept: 'mark/code',
          markers: [
            'mark/code.header',
            'mark/code.py',
          ],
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
  });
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
        chapter: ChapterId.of('tool'),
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
      isParsed: true,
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
    expect(parsed).toStrictEqual({
      isParsed: false,
      problems: [
        {
          path: 'subject.chapter',
          problem: InputProblemCode.EmptyChapterId,
        },
      ],
    });
  });
});
