import { afterAll, describe, expect, it } from 'bun:test';

import type { Statement } from '@droneey/constitution-model';
import {
  Level,
  ParameterStatus,
  PartKind,
  StatementStatus,
  ValueKind,
} from '@droneey/constitution-model';

import { readGolden } from '#/__tests__/golden.fixtures';

import { enterRepository } from '../../../__tests__/repository.fixtures';
import type { SiteBook } from '../book.adapter';
import { readStandardBook } from '../book.adapter';
import { buildBookPages, buildBookTerms } from '../book-pages.adapter';
import { createBookFolderFixture } from './book.fixtures';

const { leave, repository } = enterRepository({
  files: createBookFolderFixture('packages/book-standard'),
});

afterAll(leave);

const book = readStandardBook(repository.root);

const loose: Statement = {
  demand: [
    {
      concepts: [],
      kind: PartKind.Term,
      written: 'loose',
    },
    {
      kind: PartKind.Text,
      text: ' and ',
    },
    {
      concepts: [
        'std/ghost',
      ],
      kind: PartKind.Term,
      written: 'ghost',
    },
    {
      kind: PartKind.Text,
      text: ' within ',
    },
    {
      kind: PartKind.Code,
      parts: [
        {
          inForce: {
            status: ParameterStatus.Unknown,
          },
          kind: PartKind.Parameter,
          parameter: 'width',
        },
      ],
    },
    {
      kind: PartKind.Text,
      text: ' or ',
    },
    {
      kind: PartKind.Code,
      parts: [
        {
          inForce: {
            status: ParameterStatus.Known,
            values: [],
          },
          kind: PartKind.Parameter,
          parameter: 'unset',
        },
      ],
    },
    {
      kind: PartKind.Text,
      text: ' under ',
    },
    {
      kind: PartKind.Code,
      parts: [
        {
          inForce: {
            status: ParameterStatus.Known,
            values: [
              {
                items: [
                  'src',
                  'lib',
                ],
                kind: ValueKind.List,
              },
              {
                kind: ValueKind.Text,
                text: 'app',
              },
            ],
          },
          kind: PartKind.Parameter,
          parameter: 'folders',
        },
        {
          kind: PartKind.Text,
          text: '/',
        },
      ],
    },
    {
      kind: PartKind.Text,
      text: '.',
    },
  ],
  exempt: undefined,
  status: StatementStatus.Read,
};

const unheld: SiteBook = {
  ...book,
  read: {
    ...book.read,
    concepts: book.read.concepts.map((concept) => ({
      ...concept,
      definition: undefined,
      kindOf: 'ghost',
      preferred: undefined,
    })),
    rules: book.read.rules.map((rule) => ({
      ...rule,
      level: Level.Should,
      tightens: 'other/rule',
    })),
  },
};

const variants: Readonly<Record<string, SiteBook>> = {
  'the book as the model reads it': book,
  'its chapters and rules read in reverse, laid out as the book reads them': {
    ...book,
    read: {
      ...book.read,
      chapters: book.read.chapters.toReversed(),
      rules: book.read.rules.toReversed(),
    },
    statements: book.statements.toReversed(),
  },
  'no statement read': {
    ...book,
    statements: [],
  },
  'statements of loose terms and of values unknown, unset and listed': {
    ...book,
    statements: book.statements.map(() => loose),
  },
  'records naming what the book does not hold': unheld,
};

const collectPagesText = (pages: Readonly<Record<string, SiteBook>>): string =>
  Object.entries(pages)
    .map(([variant, each]) =>
      [
        `<!-- ${variant} -->`,
        ...buildBookPages(each, '/docs').map(
          ({ description, markdown, path, title }) =>
            `<!-- ${path}: ${title}, ${description} -->\n${markdown}`,
        ),
      ].join('\n'),
    )
    .join('\n');

describe('buildBookPages', () => {
  it('should write each page of the book as the golden file shows when the book holds every kind of record', async () => {
    // Act
    const text = collectPagesText(variants);

    // Assert
    expect(text).toBe(
      await readGolden(new URL('book-pages.adapter.golden.txt', import.meta.url), text),
    );
  });
});

describe('buildBookTerms', () => {
  it('should list every concept by its preferred word, with the page and anchor it is defined at', () => {
    // Act
    const terms = buildBookTerms(book, '/docs');

    // Assert
    expect(terms).toStrictEqual([
      {
        address: '/docs/core#code',
        admitted: [
          'source',
          'program text',
        ],
        definition: '**Code** is an artefact written for a machine.',
        kindOf: 'repository artefact',
        place: 'core',
        preferred: 'code',
      },
      {
        address: '/docs/core:code#function',
        admitted: [],
        definition: 'A **function** is code that takes inputs.',
        kindOf: 'code',
        place: 'core:code',
        preferred: 'function',
      },
      {
        address: '/docs/capabilities/data/sql:code#query',
        admitted: [],
        definition: 'A **query** is a function that reads records.',
        kindOf: 'function',
        place: 'sql:code',
        preferred: 'query',
      },
      {
        address: '/docs/capabilities/data#record',
        admitted: [],
        definition: 'A **record** is data kept.',
        kindOf: '',
        place: 'data',
        preferred: 'record',
      },
      {
        address: '/docs/core#artefact',
        admitted: [],
        definition: 'An **artefact** is what lies in the repository.',
        kindOf: '',
        place: 'core',
        preferred: 'repository artefact',
      },
    ]);
  });

  it('should name a concept by its id, of its genus by its id, when the vocabulary gives neither a word nor a definition', () => {
    // Act
    const terms = buildBookTerms(unheld, '/docs');

    // Assert
    expect(
      terms.map(({ definition, kindOf, preferred }) => [
        preferred,
        kindOf,
        definition,
      ]),
    ).toStrictEqual([
      [
        'artefact',
        'ghost',
        '',
      ],
      [
        'code',
        'ghost',
        '',
      ],
      [
        'function',
        'ghost',
        '',
      ],
      [
        'query',
        'ghost',
        '',
      ],
      [
        'record',
        'ghost',
        '',
      ],
    ]);
  });
});
