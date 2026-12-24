import { YamlValue } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { requireDefined } from '../../../shared/utils';
import type { Shelf } from '../shelf.value-object';
import { BookId, ChapterId, Requirement } from '../shelf.value-object';

const buildBookId = (text: string): BookId =>
  requireDefined(BookId.read(text), 'a book id is never empty');

const buildRequirement = (text: string): Requirement =>
  requireDefined(Requirement.read(text), 'a requirement is a book, or a book and a slice');

const buildChapterIds = (...ids: readonly string[]): ReadonlySet<ChapterId> =>
  new Set(ids.map(ChapterId.create));

const readChapters = (text: string): Shelf['chapters'] =>
  new Map(
    [
      ...readYamlMap(text),
    ].map(([id, written]) => {
      const fields = requireDefined(YamlValue.readAsMap(written), 'a chapter is written as a map');

      return [
        ChapterId.create(id),
        {
          parents: buildChapterIds(...YamlValue.listTexts(fields.get('parents'))),
          rank: Number(fields.get('rank')),
          requires: buildChapterIds(...YamlValue.listTexts(fields.get('requires'))),
        },
      ];
    }),
  );

const readBooks = (text: string): Shelf['books'] =>
  new Map(
    [
      ...readYamlMap(text),
    ].map(([id, requires]) => [
      BookId.read(id),
      {
        requires: new Set(YamlValue.listTexts(requires).map(buildRequirement)),
      },
    ]),
  );

// Why: the shelf of the Quint spec's cases,
// so a case ported from tests/quint/*.test.qnt reads as it does there.
const shelf: Shelf = {
  books: readBooks('{ std: [], acme: ["std:code"], lean: [std] }'),
  chapters: readChapters(`
    javascript: { rank: 3 }
    typescript: { rank: 3, requires: [javascript] }
    react: { rank: 4, requires: [typescript] }
    python: { rank: 3 }
    web: { rank: 1 }
    web-http: { rank: 1, parents: [web] }
  `),
};

// Why: each chapter is written by its rank and the chapters it names,
// and each book by what it requires, an empty key a book with no id.
const buildShelf = (chapters: string, books = '{}'): Shelf => ({
  books: new Map([
    ...shelf.books,
    ...readBooks(books),
  ]),
  chapters: new Map([
    ...shelf.chapters,
    ...readChapters(chapters),
  ]),
});

export { buildBookId, buildChapterIds, buildRequirement, buildShelf, readChapters, shelf };
