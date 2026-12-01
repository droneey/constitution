import { describe, expect, it } from 'bun:test';

import {
  buildDeclaration,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { Contents } from '../../../contents/value-objects';
import { BookValues } from '../../../contents/value-objects';
import { readDeclaredBooks } from '../../../declaration/services';
import { Declaration } from '../../../declaration/value-objects';
import { ChapterId, Requirement } from '../../../shelf/value-objects';
import { ParameterStatus, ValueKind } from '../../value-objects';
import { findBookValueInForce, findUnitValueInForce } from '../value-reading.service';

const std = readStdWith();
const python = ChapterId.create('python');

describe('findBookValueInForce', () => {
  it.each<{
    readonly condition: string;
    readonly path: string | undefined;
    readonly text: string;
  }>([
    {
      condition: "the file lies in a python module, where python's setter holds",
      path: 'src/a.py',
      text: 'Exc',
    },
    {
      condition: "the file lies outside python's modules",
      path: 'src/a.js',
      text: 'Error',
    },
    {
      condition: 'no file is read',
      path: undefined,
      text: 'Error',
    },
  ])('should give $text when $condition', ({ path, text }) => {
    // Act
    const values = findBookValueInForce(std, {
      conditions: [],
      declared: [
        python,
      ],
      parameter: 'suffix-word',
      path,
    });

    // Assert
    expect(values).toStrictEqual({
      status: ParameterStatus.Known,
      values: [
        {
          kind: ValueKind.Text,
          text,
        },
      ],
    });
  });

  it('should give the strictest of the default and the declared chapters for an ordered number', () => {
    // Act
    const values = findBookValueInForce(std, {
      conditions: [
        python,
      ],
      declared: [
        python,
      ],
      parameter: 'max-lines',
      path: undefined,
    });

    // Assert
    expect(values).toStrictEqual({
      status: ParameterStatus.Known,
      values: [
        {
          kind: ValueKind.Number,
          number: 50,
        },
      ],
    });
  });

  it('should answer unknown when the book holds no such parameter', () => {
    // Act
    const values = findBookValueInForce(std, {
      conditions: [],
      declared: [],
      parameter: 'ghost-word',
      path: undefined,
    });

    // Assert
    expect(values).toStrictEqual({
      status: ParameterStatus.Unknown,
    });
  });

  it('should answer known with no value when neither a default nor a sets reaches the reader', () => {
    // Act
    const values = findBookValueInForce(std, {
      conditions: [],
      declared: [],
      parameter: 'owed-limit',
      path: undefined,
    });

    // Assert
    expect(values).toStrictEqual({
      status: ParameterStatus.Known,
      values: [],
    });
  });
});

const unit = buildDeclaration({
  books: [
    Requirement.read('std:code'),
  ].filter((requirement) => requirement !== undefined),
  chapters: [
    'python',
  ],
});
const { contents, read } = readDeclaredBooks(unit, [
  std,
]);
const join = BookValues.createJoin(contents, BookValues.listGlobMarkers(contents, read.markers));

describe('findUnitValueInForce', () => {
  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly path: string | undefined;
    readonly text: string;
  }>([
    {
      chapters: [
        'python',
      ],
      condition: "the unit declares python and the file lies in a python module's place",
      path: 'src/a.py',
      text: 'Exc',
    },
    {
      chapters: [
        'python',
      ],
      condition: 'the unit declares python and no file is read',
      path: undefined,
      text: 'Error',
    },
    {
      chapters: [],
      condition: 'the unit does not declare python, whose setter it then leaves out',
      path: 'src/a.py',
      text: 'Error',
    },
  ])('should give $text when $condition', ({ chapters, path, text }) => {
    // Act
    const values = findUnitValueInForce(
      contents,
      Declaration.create({
        ...unit,
        chapters,
      }),
      {
        conditions: new Set(),
        join,
        parameter: 'std/suffix-word',
        path,
      },
    );

    // Assert
    expect(values).toStrictEqual({
      status: ParameterStatus.Known,
      values: [
        {
          kind: ValueKind.Text,
          text,
        },
      ],
    });
  });

  it.each<{
    readonly condition: string;
    readonly settings: Contents['settings'];
  }>([
    {
      condition: 'only the project sets it',
      settings: new Map([
        [
          'std/suffix-word',
          [
            {
              book: undefined,
              chapter: ChapterId.create('core'),
              holdsIn: new Set(),
              value: {
                kind: ValueKind.Text,
                text: 'Fault',
              },
            },
          ],
        ],
      ]),
    },
    {
      condition: 'nothing sets it',
      settings: new Map(),
    },
  ])('should give the default when $condition', ({ settings }) => {
    // Act
    const values = findUnitValueInForce(
      {
        ...contents,
        settings,
      },
      Declaration.create(unit),
      {
        conditions: new Set(),
        join,
        parameter: 'std/suffix-word',
        path: undefined,
      },
    );

    // Assert
    expect(values).toStrictEqual({
      status: ParameterStatus.Known,
      values: [
        {
          kind: ValueKind.Text,
          text: 'Error',
        },
      ],
    });
  });

  it('should answer unknown when no declared book holds the parameter', () => {
    // Act
    const values = findUnitValueInForce(contents, Declaration.create(unit), {
      conditions: new Set(),
      join,
      parameter: 'std/ghost-word',
      path: undefined,
    });

    // Assert
    expect(values).toStrictEqual({
      status: ParameterStatus.Unknown,
    });
  });
});
