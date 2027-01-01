import { describe, expect, it } from 'bun:test';

import { MAX_TEXT_BYTES } from '../../../../../domain/generation/errors';
import { ProjectFolder } from '../../../../../domain/shared/value-objects';
import type { MemoryStart } from '../../../../contracts/__tests__/memory-project.fixtures';
import { createMemoryProject } from '../../../../contracts/__tests__/memory-project.fixtures';
import {
  createBookQueriesFake,
  createModelQueriesFake,
} from '../../../../contracts/__tests__/model-queries.fake';
import { createProjectFilesFake } from '../../../../contracts/__tests__/project-files.fake';
import type { ShippedFiles } from '../../../../contracts/__tests__/shipped-books.fake';
import { createShippedBooksFake } from '../../../../contracts/__tests__/shipped-books.fake';
import { createVersionControlFake } from '../../../../contracts/__tests__/version-control.fake';
import { summarizeFailure } from '../../../__tests__/presets.fixtures';
import { OutcomeStatus } from '../../../shared/outcome';
import { createCheckBooks } from '../check-books.use-case';

type Files = Readonly<Record<string, string>>;

const NOTHING = 'concepts: []\nfact-types: []\nparameters: []\n';

const writeList = (field: string, items: readonly string[]): string =>
  `${field}: [${items.map((each) => JSON.stringify(each)).join(', ')}]\n`;

interface BookOf {
  readonly at: string;
  readonly id: string;
  readonly requires?: readonly string[];
}

const buildBook = ({ at, id, requires = [] }: BookOf): Files => ({
  [`${at}book.yaml`]: `id: ${id}\n${writeList('requires', requires)}`,
  [`${at}core/chapter.yaml`]: 'requires: []\nsets: {}\n',
  [`${at}core/markers.yaml`]: '[]\n',
  [`${at}core/vocabulary.yaml`]: NOTHING,
});

const addSlice = (at: string): Files => ({
  [`${at}core/_code/markers.yaml`]: '[]\n',
  [`${at}core/_code/vocabulary.yaml`]: NOTHING,
});

const declare = (books: readonly string[] = [], exclude: readonly string[] = []): string =>
  `${writeList('books', books)}chapters: []\n${writeList('exclude', exclude)}overrides: []\n`;

const shippedBase: Files = {
  ...buildBook({
    at: '',
    id: 'base',
  }),
  ...addSlice(''),
};

const OWN = '.droneey/constitution/books/';

const checkBooks = (start: MemoryStart, shipped?: ShippedFiles): unknown => {
  const memory = createMemoryProject(start);
  const checked = createCheckBooks({
    bookQueries: createBookQueriesFake(),
    modelQueries: createModelQueriesFake(),
    projectFiles: createProjectFilesFake(memory),
    shippedBooks: createShippedBooksFake(shipped),
    versionControl: createVersionControlFake(memory),
  })({
    project: ProjectFolder.require('/memory'),
  });

  return checked.status === OutcomeStatus.Done
    ? checked.value.books.map(({ book, findings, notes, refusal }) =>
        [
          book,
          ...(refusal === undefined
            ? []
            : [
                refusal.code,
                ...refusal.paths,
              ]),
          ...findings.map(({ code }) => code),
          ...notes.map(({ code }) => `note ${code}`),
        ].join(' '),
      )
    : summarizeFailure(checked.failure);
};

const buildAcme = (unit = ''): Files =>
  buildBook({
    at: `${unit}${OWN}acme/`,
    id: 'acme',
    requires: [
      'base:code',
    ],
  });

const acme = buildAcme();

const installedElsewhere: Files = {
  ...buildBook({
    at: 'apps/shop/installed/base/',
    id: 'base',
  }),
  ...addSlice('apps/shop/installed/base/'),
};

const faulty: Files = {
  [`${OWN}app/book.yaml`]: 'id: app\nrequires: []\n',
  [`${OWN}app/core/chapter.yaml`]: 'requires: []\nsets: {}\n',
  [`${OWN}app/core/vocabulary.yaml`]: NOTHING,
};

describe('checkBooks', () => {
  it('should check each book of the project, none git ignores, a unit excludes or that is gone from the disk', () => {
    // Arrange
    const installed = buildBook({
      at: 'node_modules/installed/',
      id: 'installed',
    });
    const start = {
      files: {
        ...buildBook({
          at: '',
          id: 'top',
        }),
        ...buildBook({
          at: 'fixtures/wrong/',
          id: 'wrong',
        }),
        ...faulty,
        ...installed,
        'constitution.yaml': declare(
          [],
          [
            'fixtures/**',
          ],
        ),
        'packages/moved/README.md': 'Moved.\n',
      },
      ignored: Object.keys(installed),
      tracked: [
        'packages/moved/book.yaml',
        'packages/removed/book.yaml',
      ],
    };

    // Act
    const checked = checkBooks(start);

    // Assert
    expect(checked).toStrictEqual([
      '.',
      `${OWN}app record-file-missing`,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly files: Files;
    readonly found?: readonly string[];
    readonly shipped?: ShippedFiles;
  }>([
    {
      condition: 'as another book of the project past one of another id in the folder of that id',
      files: {
        ...buildBook({
          at: `${OWN}base/`,
          id: 'other',
        }),
        ...buildBook({
          at: 'packages/base/',
          id: 'base',
        }),
        ...addSlice('packages/base/'),
        'constitution.yaml': declare(),
      },
      found: [
        `${OWN}base`,
        'packages/base',
      ],
    },
    {
      condition: 'as another book of the project',
      files: {
        ...buildBook({
          at: 'packages/base/',
          id: 'base',
        }),
        ...addSlice('packages/base/'),
        'constitution.yaml': declare(),
      },
      found: [
        'packages/base',
      ],
    },
    {
      condition: 'as the first by its path of two books of one id',
      files: {
        ...buildBook({
          at: 'packages/base/',
          id: 'base',
        }),
        ...addSlice('packages/base/'),
        ...buildBook({
          at: 'packages/zbase/',
          id: 'base',
        }),
        'constitution.yaml': declare(),
      },
      found: [
        'packages/base',
        'packages/zbase',
      ],
    },
    {
      condition: 'among those the program ships, before another book of the project',
      files: {
        ...buildBook({
          at: 'packages/base/',
          id: 'base',
        }),
        'constitution.yaml': declare(),
      },
      found: [
        'packages/base',
      ],
      shipped: {
        base: shippedBase,
      },
    },
    {
      condition: 'at the path its unit lists, before another book of the project',
      files: {
        ...buildBook({
          at: 'installed/base/',
          id: 'base',
        }),
        ...addSlice('installed/base/'),
        ...buildBook({
          at: 'packages/base/',
          id: 'base',
        }),
        'constitution.yaml': declare(
          [
            './installed/base:code',
          ],
          [
            'installed/**',
          ],
        ),
      },
      found: [
        'packages/base',
      ],
    },
    {
      condition: 'as one that requires it back',
      files: {
        ...buildBook({
          at: `${OWN}base/`,
          id: 'base',
          requires: [
            'acme',
          ],
        }),
        ...addSlice(`${OWN}base/`),
        'constitution.yaml': declare(),
      },
      found: [
        `${OWN}base`,
      ],
    },
    {
      condition: 'among those the program ships, when a folder of its id in the unit holds none',
      files: {
        'constitution.yaml': declare(),
        [`${OWN}base/core/chapter.yaml`]: 'a'.repeat(MAX_TEXT_BYTES + 1),
      },
      shipped: {
        base: shippedBase,
      },
    },
    {
      condition: 'at the path its unit lists beside a book found nowhere and one over the bound',
      files: {
        ...buildBook({
          at: 'installed/base/',
          id: 'base',
        }),
        ...addSlice('installed/base/'),
        'constitution.yaml': declare(
          [
            './installed/base:code',
            './installed/large:code',
            'none:code',
            'swollen:code',
          ],
          [
            'installed/**',
          ],
        ),
        'installed/large/book.yaml': 'a'.repeat(MAX_TEXT_BYTES + 1),
      },
      shipped: {
        swollen: {
          'book.yaml': 'a'.repeat(MAX_TEXT_BYTES + 1),
        },
      },
    },
    {
      condition: 'as a shipped book past one of another id in the folder of that id',
      files: {
        ...buildBook({
          at: `${OWN}base/`,
          id: 'other',
        }),
        'constitution.yaml': declare(),
      },
      found: [
        `${OWN}base`,
      ],
      shipped: {
        base: shippedBase,
      },
    },
    {
      condition: 'as a shipped book that requires another',
      files: {
        'constitution.yaml': declare(),
      },
      shipped: {
        base: {
          ...shippedBase,
          ...buildBook({
            at: '',
            id: 'base',
            requires: [
              'root',
            ],
          }),
        },
        root: buildBook({
          at: '',
          id: 'root',
        }),
      },
    },
    {
      condition: 'as a shipped book when its unit lists a book found nowhere',
      files: {
        'constitution.yaml': declare([
          'none:code',
        ]),
      },
      shipped: {
        base: shippedBase,
      },
    },
  ])('should find the book an own one requires $condition', ({ files, found = [], shipped }) => {
    // Act
    const checked = checkBooks(
      {
        files: {
          ...acme,
          ...files,
        },
      },
      shipped,
    );

    // Assert
    expect(checked).toStrictEqual([
      `${OWN}acme`,
      ...found,
    ]);
  });

  it('should find the book an own one requires in the nearest unit, before a unit above', () => {
    // Act
    const checked = checkBooks({
      files: {
        ...buildAcme('packages/shop/'),
        ...buildBook({
          at: `packages/shop/${OWN}base/`,
          id: 'base',
        }),
        ...addSlice(`packages/shop/${OWN}base/`),
        ...buildBook({
          at: `${OWN}base/`,
          id: 'base',
        }),
        'constitution.yaml': declare(),
        'packages/constitution.yaml': declare(),
        'packages/shop/constitution.yaml': declare(),
      },
    });

    // Assert
    expect(checked).toStrictEqual([
      `${OWN}base`,
      `packages/shop/${OWN}acme`,
      `packages/shop/${OWN}base`,
    ]);
  });

  it.each<{
    readonly answer: readonly string[] | string;
    readonly condition: string;
    readonly shipped?: ShippedFiles;
    readonly start: MemoryStart;
  }>([
    {
      answer: [
        `${OWN}acme book-not-found base names-nothing`,
        `${OWN}app record-file-missing`,
      ],
      condition: 'when no folder holds a book it requires',
      start: {
        files: {
          ...acme,
          ...faulty,
          'constitution.yaml': declare(),
        },
      },
    },
    {
      answer: [
        `${OWN}acme book-not-found base names-nothing`,
      ],
      condition: 'when only a unit that does not hold it finds the book it requires',
      start: {
        files: {
          ...acme,
          ...installedElsewhere,
          'apps/shop/constitution.yaml': declare([
            './installed/base:code',
            './apps/shop/installed/base:code',
          ]),
          'constitution.yaml': declare(),
        },
        ignored: Object.keys(installedElsewhere),
      },
    },
    {
      answer: [
        `${OWN}acme book-not-found base names-nothing`,
      ],
      condition: 'when the folder of a book it requires holds another',
      start: {
        files: {
          ...acme,
          'constitution.yaml': declare(),
        },
      },
      shipped: {
        base: buildBook({
          at: '',
          id: 'other',
        }),
      },
    },
    {
      answer: [
        `${OWN}acme file-too-large ${OWN}acme/core/README.md`,
        `${OWN}app record-file-missing`,
        `packages/user book-not-found acme names-nothing`,
      ],
      condition: 'when a file of it is over the bound',
      start: {
        files: {
          ...acme,
          ...faulty,
          ...buildBook({
            at: 'packages/user/',
            id: 'user',
            requires: [
              'acme',
            ],
          }),
          'constitution.yaml': declare(),
          'packages/user/constitution.yaml': declare(),
          [`${OWN}acme/core/README.md`]: 'a'.repeat(MAX_TEXT_BYTES + 1),
        },
      },
    },
    {
      answer: [
        `${OWN}both book-not-found none names-nothing`,
      ],
      condition: 'when it requires a book found beside one found nowhere',
      shipped: {
        base: shippedBase,
      },
      start: {
        files: {
          ...buildBook({
            at: `${OWN}both/`,
            id: 'both',
            requires: [
              'base:code',
              'none:code',
            ],
          }),
          'constitution.yaml': declare(),
        },
      },
    },
    {
      answer: 'file-too-large packages/user/constitution.yaml',
      condition: 'when a declaration is over the bound',
      start: {
        files: {
          'constitution.yaml': declare(),
          'packages/user/constitution.yaml': 'a'.repeat(MAX_TEXT_BYTES + 1),
        },
      },
    },
    {
      answer: [],
      condition: 'when its record is gone and a file left there is over the bound',
      start: {
        files: {
          'constitution.yaml': declare(),
          [`${OWN}moved/core/README.md`]: 'a'.repeat(MAX_TEXT_BYTES + 1),
        },
        tracked: [
          `${OWN}moved/book.yaml`,
        ],
      },
    },
    {
      answer: [
        `${OWN}linked book-record-missing`,
      ],
      condition: 'when its record is a link',
      start: {
        files: {
          ...buildBook({
            at: `${OWN}linked/`,
            id: 'linked',
          }),
          'constitution.yaml': declare(),
        },
        links: [
          `${OWN}linked/book.yaml`,
        ],
      },
    },
    {
      answer: [
        `${OWN}app record-file-missing`,
      ],
      condition: 'when the declaration of a unit beside it is a link',
      start: {
        files: {
          ...faulty,
          'constitution.yaml': declare(),
        },
        links: [
          'apps/a/constitution.yaml',
        ],
      },
    },
    {
      answer: 'no-repository',
      condition: 'when the folder is in no repository',
      start: {
        isRepository: false,
      },
    },
  ])('should tell what it finds in the project $condition', ({ answer, shipped, start }) => {
    // Act
    const checked = checkBooks(start, shipped);

    // Assert
    expect(checked).toStrictEqual(answer);
  });
});
