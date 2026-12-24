import { afterAll, describe, expect, it } from 'bun:test';

import type {
  InlinePart,
  Statement,
  StatementPart,
  ValuesInForce,
} from '@droneey/constitution-model';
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
import { bookFolderFixture } from './book.fixtures';

const repository = enterRepository(bookFolderFixture, afterAll);

const book = readStandardBook(repository.root);

const createText = (text: string): InlinePart & StatementPart => ({
  kind: PartKind.Text,
  text,
});

const createTerm = (written: string, concepts: readonly string[]): StatementPart => ({
  concepts,
  kind: PartKind.Term,
  written,
});

const createParameter = (parameter: string, inForce: ValuesInForce): InlinePart => ({
  inForce,
  kind: PartKind.Parameter,
  parameter,
});

const createCode = (...parts: readonly InlinePart[]): StatementPart => ({
  kind: PartKind.Code,
  parts,
});

const loose: Statement = {
  demand: [
    createTerm('loose', []),
    createText(' and '),
    createTerm('ghost', [
      'std/ghost',
    ]),
    createText(' within '),
    createCode(
      createParameter('width', {
        status: ParameterStatus.Unknown,
      }),
    ),
    createText(' or '),
    createCode(
      createParameter('unset', {
        status: ParameterStatus.Known,
        values: [],
      }),
    ),
    createText(' under '),
    createCode(
      createParameter('folders', {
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
      }),
      createText('/'),
    ),
    createText('.'),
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
      terms.map(({ definition, kindOf, preferred }) => `${preferred} of ${kindOf}: ${definition}`),
    ).toStrictEqual([
      'artefact of ghost: ',
      'code of ghost: ',
      'function of ghost: ',
      'query of ghost: ',
      'record of ghost: ',
    ]);
  });
});
