import { describe, expect, it } from 'bun:test';

import { FirstDeclaration } from '../../../../../domain/declarations/value-objects';
import { MAX_TEXT_BYTES } from '../../../../../domain/generation/errors';
import { ProjectFolder, Refusal, RefusalCode } from '../../../../../domain/shared/value-objects';
import type { StepRunner } from '../../../../contracts';
import { RunStatus } from '../../../../contracts';
import type { MemoryStart } from '../../../../contracts/__tests__/memory-project.fixtures';
import { createMemoryProject } from '../../../../contracts/__tests__/memory-project.fixtures';
import { createModelQueriesFake } from '../../../../contracts/__tests__/model-queries.fake';
import { createProjectFilesFake } from '../../../../contracts/__tests__/project-files.fake';
import type { ShippedFiles } from '../../../../contracts/__tests__/shipped-books.fake';
import { createShippedBooksFake } from '../../../../contracts/__tests__/shipped-books.fake';
import { createStepRunnerFake } from '../../../../contracts/__tests__/step-runner.fake';
import { createVersionControlFake } from '../../../../contracts/__tests__/version-control.fake';
import { summarizeFailure } from '../../../__tests__/presets.fixtures';
import { OutcomeStatus } from '../../../shared/outcome';
import { createInitProject } from '../init-project.use-case';

const DECLARATION = 'constitution.yaml';

const book = {
  'book.yaml': 'id: book-standard\nrequires: []\n',
  'core/_code/markers.yaml': '[]\n',
  'core/_code/vocabulary.yaml': 'concepts: []\nfact-types: []\nparameters: []\n',
  'core/chapter.yaml': 'requires: []\nsets: {}\n',
  'core/markers.yaml': '[]\n',
  'core/vocabulary.yaml': 'concepts: []\nfact-types: []\nparameters: []\n',
};

const ownBook = Object.fromEntries(
  Object.entries(book).map(([path, text]) => [
    `.droneey/constitution/books/book-standard/${path}`,
    text,
  ]),
);

const tooLarge = {
  ...book,
  'core/chapter.yaml': 'a'.repeat(MAX_TEXT_BYTES + 1),
};

const withBook: ShippedFiles = {
  'book-standard': book,
};

interface InitStart {
  readonly shipped?: ShippedFiles;
  readonly start?: MemoryStart;
  readonly stepRunner?: StepRunner;
}

const initProject = ({ shipped = withBook, start = {}, stepRunner }: InitStart) => {
  const memory = createMemoryProject(start);
  const started = createInitProject({
    modelQueries: createModelQueriesFake(),
    projectFiles: createProjectFilesFake(memory),
    shippedBooks: createShippedBooksFake(shipped),
    stepRunner: stepRunner ?? createStepRunnerFake(memory),
    versionControl: createVersionControlFake(memory),
  })({
    project: ProjectFolder.require('/memory'),
  });

  return {
    answer:
      started.status === OutcomeStatus.Done
        ? String(started.value.declaration)
        : summarizeFailure(started.failure),
    declaration: memory.files.get(DECLARATION),
  };
};

describe('initProject', () => {
  it.each<{
    readonly condition: string;
    readonly start: InitStart;
  }>([
    {
      condition: 'when the program ships the standard book',
      start: {},
    },
    {
      condition: 'when the project holds a copy of the standard book of its own',
      start: {
        shipped: {},
        start: {
          files: ownBook,
        },
      },
    },
    {
      condition: 'when the folder it is staged in is there already',
      start: {
        start: {
          files: {
            '.droneey/constitution/presets.gen/.tmp/left': '',
          },
        },
      },
    },
    {
      condition: 'when a folder of that name in the project holds no book',
      start: {
        start: {
          files: {
            '.droneey/constitution/books/book-standard/README.md': 'Soon.\n',
          },
        },
      },
    },
    {
      condition: 'when the project holds a copy of its own and the shipped one is over the bound',
      start: {
        shipped: {
          'book-standard': tooLarge,
        },
        start: {
          files: ownBook,
        },
      },
    },
  ])('should write the first declaration of a project $condition', ({ start }) => {
    // Act
    const started = initProject(start);

    // Assert
    expect(started).toStrictEqual({
      answer: DECLARATION,
      declaration: FirstDeclaration.text,
    });
  });

  it.each<{
    readonly answer: string;
    readonly condition: string;
    readonly declaration?: string;
    readonly start: InitStart;
  }>([
    {
      answer: 'already-declared constitution.yaml',
      condition: 'when the project has a declaration',
      declaration: 'books: []\n',
      start: {
        start: {
          files: {
            [DECLARATION]: 'books: []\n',
          },
        },
      },
    },
    {
      answer: 'root-file-unreadable constitution.yaml',
      condition: 'when a link lies where the declaration would',
      start: {
        start: {
          links: [
            DECLARATION,
          ],
        },
      },
    },
    {
      answer: 'book-not-found constitution.yaml: book-standard',
      condition: 'when the program ships no standard book',
      start: {
        shipped: {},
      },
    },
    {
      answer: 'book-not-found constitution.yaml: book-standard',
      condition: 'when the folder of the standard book holds no book',
      start: {
        shipped: {
          'book-standard': {
            'README.md': 'Soon.\n',
          },
        },
      },
    },
    {
      answer: 'file-too-large /release/books/book-standard/core/chapter.yaml',
      condition: 'when a file of the standard book is over the bound',
      start: {
        shipped: {
          'book-standard': tooLarge,
        },
      },
    },
    {
      answer: 'findings',
      condition: 'when the standard book lacks its rules on code',
      start: {
        shipped: {
          'book-standard': {
            'book.yaml': book['book.yaml'],
          },
        },
      },
    },
    {
      answer: 'book-not-found constitution.yaml: book-standard',
      condition: 'when the folder of the standard book holds another',
      start: {
        shipped: {
          'book-standard': {
            'book.yaml': 'id: other\nrequires: []\n',
          },
        },
      },
    },
    {
      answer: 'book-not-found constitution.yaml: base',
      condition: 'when the standard book requires one found nowhere',
      start: {
        shipped: {
          'book-standard': {
            ...book,
            'book.yaml': 'id: book-standard\nrequires: ["base:code"]\n',
          },
        },
      },
    },
    {
      answer: 'path-ignored constitution.yaml',
      condition: 'when git would ignore the declaration, before any book is read',
      start: {
        shipped: {
          'book-standard': tooLarge,
        },
        start: {
          ignored: [
            DECLARATION,
          ],
        },
      },
    },
    {
      answer: 'path-outside .droneey/constitution/presets.gen/.tmp',
      condition:
        'when a link leads the folder it is staged in out of the project, before any book is read',
      start: {
        shipped: {
          'book-standard': tooLarge,
        },
        start: {
          links: [
            '.droneey',
          ],
        },
      },
    },
    {
      answer: 'no-repository',
      condition: 'when the folder is in no repository',
      start: {
        start: {
          isRepository: false,
        },
      },
    },
  ])(
    'should refuse and leave the project as it is $condition',
    ({ answer, declaration, start }) => {
      // Act
      const started = initProject(start);

      // Assert
      expect(started).toStrictEqual({
        answer,
        declaration,
      });
    },
  );

  it('should refuse when the write of the declaration is stopped', () => {
    // Act
    const { answer } = initProject({
      stepRunner: {
        run: () => ({
          done: [],
          refusal: Refusal.create(RefusalCode.ChangedDuringWrite, [
            DECLARATION,
          ]),
          status: RunStatus.Stopped,
        }),
      },
    });

    // Assert
    expect(answer).toBe('changed-during-write constitution.yaml');
  });
});
