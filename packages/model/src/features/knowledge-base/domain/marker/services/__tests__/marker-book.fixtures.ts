import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildMap,
  buildReadBook,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';

const buildParameter = (id: string, fallback: YamlValue): YamlValue =>
  buildMap({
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

const buildMarker = ({ concept, form, id, neg = [], pos = [] }: MarkerOf): YamlValue =>
  buildMap({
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
      yaml: buildMap({
        id: 'std',
        requires: [],
      }),
    },
    'core/chapter.yaml': {
      yaml: buildMap({
        requires: [],
        sets: buildMap({}),
      }),
    },
    'core/markers.yaml': {
      yaml: markers.core ?? [],
    },
    'core/vocabulary.yaml': {
      yaml: buildMap({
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
        'fact-types': [],
        parameters: [
          buildParameter('ext-word', 'txt'),
          buildParameter('folder-word', 'src'),
          buildParameter('ghost-word', undefined),
        ],
      }),
    },
    'implementations/@ruff/chapter.yaml': {
      yaml: buildMap({
        requires: [
          'python',
        ],
        sets: sets.ruff ?? buildMap({}),
      }),
    },
    'implementations/@ruff/markers.yaml': {
      yaml: markers.ruff ?? [],
    },
    'implementations/@ruff/vocabulary.yaml': {
      yaml: emptyVocabulary,
    },
    'languages/@js/chapter.yaml': {
      yaml: buildMap({
        requires: [],
        sets: buildMap({}),
      }),
    },
    'languages/@js/markers.yaml': {
      yaml: markers.js ?? [],
    },
    'languages/@js/vocabulary.yaml': {
      yaml: emptyVocabulary,
    },
    'languages/@python/chapter.yaml': {
      yaml: buildMap({
        requires: [],
        sets: sets.python ?? buildMap({}),
      }),
    },
    'languages/@python/markers.yaml': {
      yaml: markers.python ?? [],
    },
    'languages/@python/vocabulary.yaml': {
      yaml: buildMap({
        concepts: [
          buildConcept({
            id: 'py-file',
            kindOf: 'file',
          }),
        ],
        'fact-types': [],
        parameters: [],
      }),
    },
  };
  const read = buildReadBook('std', files);

  return {
    read,
    values: BookValues.create(read),
  };
};

export type { MarkerBookOf, MarkerOf };
export { buildMarker, readMarkerBook };
