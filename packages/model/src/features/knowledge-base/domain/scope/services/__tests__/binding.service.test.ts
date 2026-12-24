import { describe, expect, it } from 'bun:test';

import { Declaration } from '../../../declaration/value-objects';
import { buildDeclarationRecord } from '../../../declaration/value-objects/__tests__/declaration.fixtures';
import type { Placed } from '../../../record/value-objects';
import type { BookId } from '../../../shelf/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId, shelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { buildPlacedAt } from '../../value-objects/__tests__/sight.fixtures';
import {
  checkIsRuleBound,
  checkMarkerApplies,
  createDeclaredSetterCheck,
} from '../binding.service';

const buildDeclared = (books: string): Declaration =>
  Declaration.create(
    buildDeclarationRecord(`
      books: ${books}
      chapters: [react, web-http]
      overrides:
        - { rule: std/off-rule, level: off }
        - { chapter: std/web-http, level: off }
        - { chapter: acme/react, level: off }
    `),
  );

describe('checkIsRuleBound', () => {
  it.each<{
    readonly condition: string;
    readonly id?: string;
    readonly isBoundThere: boolean;
    readonly placed: Placed;
  }>([
    {
      condition: 'the declaration brings its slice and holds its conditions',
      isBoundThere: true,
      placed: buildPlacedAt('std/typescript/_code'),
    },
    {
      condition: 'its with is a chapter the declaration holds through requires',
      isBoundThere: true,
      placed: buildPlacedAt('std/web/_code', 'javascript'),
    },
    {
      condition: 'it lies in a slice the declaration does not bring',
      isBoundThere: false,
      placed: buildPlacedAt('std/typescript/_workflow'),
    },
    {
      condition: 'the declaration turns it off',
      id: 'std/off-rule',
      isBoundThere: false,
      placed: buildPlacedAt('std/typescript/_code'),
    },
    {
      condition: 'the declaration turns off a rule of its id in another book',
      id: 'std/off-rule',
      isBoundThere: true,
      placed: buildPlacedAt('acme/typescript/_code'),
    },
    {
      condition: 'the declaration turns off the chapter of its book',
      isBoundThere: false,
      placed: buildPlacedAt('std/web-http/_code'),
    },
    {
      condition: 'the declaration turns off a chapter of its id in another book',
      isBoundThere: true,
      placed: buildPlacedAt('std/react/_code'),
    },
    {
      condition: 'its with names a chapter the declaration does not hold',
      isBoundThere: false,
      placed: buildPlacedAt('std/typescript/_code', 'python'),
    },
    {
      condition: 'it lies at a chapter level',
      isBoundThere: false,
      placed: buildPlacedAt('std/typescript'),
    },
    {
      condition: 'it lies at a chapter level of a book the declaration lists bare',
      isBoundThere: false,
      placed: buildPlacedAt('lean/typescript'),
    },
  ])('should bind $isBoundThere when $condition', ({ id = 'std/r', isBoundThere, placed }) => {
    // Act
    const isRuleBound = checkIsRuleBound(shelf, buildDeclared('["std:code", "acme:code", lean]'), {
      id,
      placed,
    });

    // Assert
    expect(isRuleBound).toBe(isBoundThere);
  });
});

describe('checkMarkerApplies', () => {
  it.each([
    {
      books: '[std]',
      condition: 'it lies at a chapter level of a book listed bare',
      isApplying: true,
      place: 'std/typescript',
    },
    {
      books: '["acme:code"]',
      condition: 'it lies in a slice a listed book requires',
      isApplying: true,
      place: 'std/typescript/_code',
    },
    {
      books: '[std]',
      condition: 'it lies in a slice no listed book brings',
      isApplying: false,
      place: 'std/typescript/_code',
    },
    {
      books: '[lean, "acme:code"]',
      condition: 'it lies in a slice only the second listed book requires',
      isApplying: true,
      place: 'std/typescript/_code',
    },
    {
      books: '["std:code"]',
      condition: 'its chapter is not held',
      isApplying: false,
      place: 'std/python/_code',
    },
  ])('should apply $isApplying when $condition', ({ books, isApplying, place }) => {
    // Act
    const applies = checkMarkerApplies(shelf, buildDeclared(books), buildPlacedAt(place));

    // Assert
    expect(applies).toBe(isApplying);
  });
});

describe('createDeclaredSetterCheck', () => {
  it.each<{
    readonly book: BookId | undefined;
    readonly chapter: string;
    readonly condition: string;
    readonly isDeclared: boolean;
  }>([
    {
      book: buildBookId('std'),
      chapter: 'core',
      condition: 'a declared book sets it in core',
      isDeclared: true,
    },
    {
      book: buildBookId('std'),
      chapter: 'react',
      condition: 'a declared book sets it in a declared chapter',
      isDeclared: true,
    },
    {
      book: buildBookId('std'),
      chapter: 'python',
      condition: 'a declared book sets it in a chapter not declared',
      isDeclared: false,
    },
    {
      book: buildBookId('acme'),
      chapter: 'react',
      condition: 'a book not declared sets it',
      isDeclared: false,
    },
    {
      book: undefined,
      chapter: 'core',
      condition: 'no book sets it',
      isDeclared: false,
    },
  ])(
    'should hold a setter declared: $isDeclared when $condition',
    ({ book, chapter, isDeclared }) => {
      // Arrange
      const checkIsDeclared = createDeclaredSetterCheck(shelf, buildDeclared('["std:code"]'));

      // Act
      const answer = checkIsDeclared({
        book,
        chapter: ChapterId.create(chapter),
      });

      // Assert
      expect(answer).toBe(isDeclared);
    },
  );
});
