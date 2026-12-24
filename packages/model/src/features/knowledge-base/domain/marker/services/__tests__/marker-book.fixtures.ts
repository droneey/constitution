import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';

// Why: each chapter's `markers.yaml`, as a book writes it.
interface ChapterMarkers {
  readonly core?: string;
  readonly js?: string;
  readonly python?: string;
  readonly ruff?: string;
}

// Why: each chapter's `sets`, a YAML map on one line.
interface ChapterSets {
  readonly python?: string;
  readonly ruff?: string;
}

interface MarkerBook {
  readonly read: ReadBook;
  readonly values: BookValues;
}

const buildChapterFiles = (
  folder: string,
  markers = '[]',
  { requires = '[]', sets = '{}' } = {},
): BookFilesOf => ({
  [`${folder}/chapter.yaml`]: buildYamlFile(`{ requires: ${requires}, sets: ${sets} }`),
  [`${folder}/markers.yaml`]: buildYamlFile(markers),
  [`${folder}/vocabulary.yaml`]: buildVocabulary({}),
});

const readMarkerBook = (markers: ChapterMarkers, sets: ChapterSets = {}): MarkerBook => {
  const read = buildReadBook('std', {
    'book.yaml': buildYamlFile('{ id: std, requires: [] }'),
    ...buildChapterFiles('core', markers.core),
    'core/vocabulary.yaml': buildVocabulary({
      concepts: [
        buildConcept({
          id: 'code',
        }),
        buildConcept({
          id: 'file',
          kindOf: 'code',
        }),
        buildConcept({
          id: 'spoon',
        }),
        buildConcept({
          id: 'fork',
        }),
      ],
      parameters: readYaml(`
        - { id: ext-word, type: text, default: txt, tighten: ~ }
        - { id: folder-word, type: text, default: src, tighten: ~ }
        - { id: ghost-word, type: text, default: ~, tighten: ~ }
      `),
    }),
    ...buildChapterFiles('implementations/@ruff', markers.ruff, {
      requires: '[python]',
      sets: sets.ruff,
    }),
    ...buildChapterFiles('languages/@js', markers.js),
    ...buildChapterFiles('languages/@python', markers.python, {
      sets: sets.python,
    }),
    'languages/@python/vocabulary.yaml': buildVocabulary({
      concepts: [
        buildConcept({
          id: 'py-file',
          kindOf: 'file',
        }),
      ],
    }),
  });

  return {
    read,
    values: BookValues.create(read),
  };
};

export type { ChapterMarkers, ChapterSets };
export { readMarkerBook };
