import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';

const parameterOf = (id: string, fallback: YamlValue): YamlValue =>
  mapOf({
    default: fallback,
    id,
    tighten: undefined,
    type: typeof fallback === 'number' ? 'number' : 'text',
  });

interface MarkerOf {
  readonly concept: string;
  readonly form: Readonly<Record<string, YamlValue>>;
  readonly id: string;
  readonly neg?: readonly string[];
  readonly pos?: readonly string[];
}

const markerOf = ({ concept, form, id, neg = [], pos = [] }: MarkerOf): YamlValue =>
  mapOf({
    concept,
    id,
    ...form,
    neg,
    pos,
  });

interface ChapterMarkers {
  readonly core?: YamlValue;
  readonly js?: YamlValue;
  readonly python?: YamlValue;
  readonly ruff?: YamlValue;
}

interface ChapterSets {
  readonly python?: YamlValue;
  readonly ruff?: YamlValue;
}

interface MarkerBookOf {
  readonly markers: ChapterMarkers;
  readonly sets?: ChapterSets;
}

interface MarkerBook {
  readonly read: ReadBook;
  readonly values: BookValues;
}

const readMarkerBook = ({ markers, sets = {} }: MarkerBookOf): MarkerBook => {
  const files: BookFilesOf = {
    'book.yaml': {
      yaml: mapOf({
        id: 'std',
        requires: [],
      }),
    },
    'core/chapter.yaml': {
      yaml: mapOf({
        requires: [],
        sets: mapOf({}),
      }),
    },
    'core/markers.yaml': {
      yaml: markers.core ?? [],
    },
    'core/vocabulary.yaml': {
      yaml: mapOf({
        concepts: [
          conceptOf({
            id: 'code',
          }),
          conceptOf({
            id: 'file',
            kindOf: 'code',
          }),
          conceptOf({
            id: 'spoon',
          }),
          conceptOf({
            id: 'fork',
          }),
        ],
        'fact-types': [],
        parameters: [
          parameterOf('ext-word', 'txt'),
          parameterOf('folder-word', 'src'),
          parameterOf('ghost-word', undefined),
        ],
      }),
    },
    'implementations/@ruff/chapter.yaml': {
      yaml: mapOf({
        requires: [
          'python',
        ],
        sets: sets.ruff ?? mapOf({}),
      }),
    },
    'implementations/@ruff/markers.yaml': {
      yaml: markers.ruff ?? [],
    },
    'implementations/@ruff/vocabulary.yaml': {
      yaml: emptyVocabulary,
    },
    'languages/@js/chapter.yaml': {
      yaml: mapOf({
        requires: [],
        sets: mapOf({}),
      }),
    },
    'languages/@js/markers.yaml': {
      yaml: markers.js ?? [],
    },
    'languages/@js/vocabulary.yaml': {
      yaml: emptyVocabulary,
    },
    'languages/@python/chapter.yaml': {
      yaml: mapOf({
        requires: [],
        sets: sets.python ?? mapOf({}),
      }),
    },
    'languages/@python/markers.yaml': {
      yaml: markers.python ?? [],
    },
    'languages/@python/vocabulary.yaml': {
      yaml: mapOf({
        concepts: [
          conceptOf({
            id: 'py-file',
            kindOf: 'file',
          }),
        ],
        'fact-types': [],
        parameters: [],
      }),
    },
  };
  const read = readBookOf('std', files);

  return {
    read,
    values: BookValues.create(read),
  };
};

export type { MarkerBookOf, MarkerOf };
export { markerOf, readMarkerBook };
