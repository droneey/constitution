import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { Setter } from '../parameter.value-object';
import type { Value } from '../value.value-object';
import { ValueKind } from '../value.value-object';

const buildNumber = (number: number): Value => ({
  kind: ValueKind.Number,
  number,
});

const buildList = (...items: readonly string[]): Value => ({
  items,
  kind: ValueKind.List,
});

const buildText = (text: string): Value => ({
  kind: ValueKind.Text,
  text,
});

const buildSetter = (chapter: string, given: Value, ...holdsIn: readonly string[]): Setter => ({
  book: buildBookId('std'),
  chapter: ChapterId.create(chapter),
  holdsIn: new Set(holdsIn),
  value: given,
});

const buildBookSetter = (book: string, chapter: string, given: Value): Setter => ({
  ...buildSetter(chapter, given),
  book: buildBookId(book),
});

export { buildBookSetter, buildList, buildNumber, buildSetter, buildText };
