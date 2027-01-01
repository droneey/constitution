import { describe, expect, it } from 'bun:test';

import { readStdWith } from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { Contents } from '../../../contents/value-objects';
import { BookValues } from '../../../contents/value-objects';
import { readDeclaredBooks } from '../../../declaration/services';
import { Declaration } from '../../../declaration/value-objects';
import { buildDeclarationRecord } from '../../../declaration/value-objects/__tests__/declaration.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import type { Value } from '../../value-objects';
import { ParameterStatus } from '../../value-objects';
import {
  buildNumber,
  buildSetter,
  buildText,
} from '../../value-objects/__tests__/parameter.fixtures';
import { findBookValueInForce, findUnitValueInForce } from '../value-reading.service';

const std = readStdWith();
const book = {
  read: std,
  values: BookValues.create(std),
};
const python = ChapterId.create('python');

describe('findBookValueInForce', () => {
  it.each<{
    readonly condition: string;
    readonly conditions: readonly ChapterId[];
    readonly parameter: string;
    readonly path: string | undefined;
    readonly values: readonly Value[];
  }>([
    {
      condition: "the file lies in a python module, where python's setter holds",
      conditions: [],
      parameter: 'suffix-word',
      path: 'src/a.py',
      values: [
        buildText('Exc'),
      ],
    },
    {
      condition: "the file lies outside python's modules",
      conditions: [],
      parameter: 'suffix-word',
      path: 'src/a.js',
      values: [
        buildText('Error'),
      ],
    },
    {
      condition: 'no file is read',
      conditions: [],
      parameter: 'suffix-word',
      path: undefined,
      values: [
        buildText('Error'),
      ],
    },
    {
      condition: 'a declared chapter sets a stricter number than the default',
      conditions: [
        python,
      ],
      parameter: 'max-lines',
      path: undefined,
      values: [
        buildNumber(50),
      ],
    },
    {
      condition: 'neither a default nor a sets reaches the reader',
      conditions: [],
      parameter: 'owed-limit',
      path: undefined,
      values: [],
    },
  ])('should give the values in force when $condition', ({ values, ...asked }) => {
    // Act
    const answer = findBookValueInForce(book, {
      declared: [
        python,
      ],
      ...asked,
    });

    // Assert
    expect(answer).toStrictEqual({
      status: ParameterStatus.Known,
      values,
    });
  });

  it('should answer unknown when the book holds no such parameter', () => {
    // Act
    const answer = findBookValueInForce(book, {
      conditions: [],
      declared: [],
      parameter: 'ghost-word',
      path: undefined,
    });

    // Assert
    expect(answer).toStrictEqual({
      status: ParameterStatus.Unknown,
    });
  });
});

const unit = buildDeclarationRecord('{ books: ["std:code"], chapters: [python] }');
const { contents, read } = readDeclaredBooks(unit, [
  std,
]);
const join = BookValues.createJoin(contents, BookValues.listGlobMarkers(contents, read.markers));

describe('findUnitValueInForce', () => {
  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly path: string | undefined;
    readonly settings: Contents['settings'];
    readonly text: string;
  }>([
    {
      chapters: unit.chapters,
      condition: "the unit declares python and the file lies in a python module's place",
      path: 'src/a.py',
      settings: contents.settings,
      text: 'Exc',
    },
    {
      chapters: unit.chapters,
      condition: 'the unit declares python and no file is read',
      path: undefined,
      settings: contents.settings,
      text: 'Error',
    },
    {
      chapters: [],
      condition: 'the unit does not declare python, whose setter it then leaves out',
      path: 'src/a.py',
      settings: contents.settings,
      text: 'Error',
    },
    {
      chapters: unit.chapters,
      condition: 'only the project sets it',
      path: undefined,
      settings: new Map([
        [
          'std/suffix-word',
          [
            {
              ...buildSetter('core', buildText('Fault')),
              book: undefined,
            },
          ],
        ],
      ]),
      text: 'Error',
    },
    {
      chapters: unit.chapters,
      condition: 'nothing sets it',
      path: undefined,
      settings: new Map(),
      text: 'Error',
    },
  ])('should give $text when $condition', ({ chapters, path, settings, text }) => {
    // Act
    const answer = findUnitValueInForce(
      {
        ...contents,
        settings,
      },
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
    expect(answer).toStrictEqual({
      status: ParameterStatus.Known,
      values: [
        buildText(text),
      ],
    });
  });

  it('should answer unknown when no declared book holds the parameter', () => {
    // Act
    const answer = findUnitValueInForce(contents, Declaration.create(unit), {
      conditions: new Set(),
      join,
      parameter: 'std/ghost-word',
      path: undefined,
    });

    // Assert
    expect(answer).toStrictEqual({
      status: ParameterStatus.Unknown,
    });
  });
});
