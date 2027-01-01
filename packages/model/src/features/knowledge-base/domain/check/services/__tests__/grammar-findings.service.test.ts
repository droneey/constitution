import { describe, expect, it } from 'bun:test';

import { MarkerForm } from '../../../document/value-objects';
import { ownBook } from '../../../library/value-objects/__tests__/join-books.fixtures';
import type { MarkerPattern, MarkerRecord } from '../../../marker/value-objects';
import { coreChapter } from '../../../shelf/value-objects';
import { listAskedGrammars } from '../grammar-findings.service';

const wasm = new Uint8Array();

const buildMarker = (id: string, pattern: MarkerPattern | undefined): MarkerRecord => ({
  concept: 'code',
  fixtureCounts: {
    negatives: 0,
    positives: 0,
  },
  host: undefined,
  id,
  negatives: [],
  pattern,
  place: {
    chapter: coreChapter,
    slice: undefined,
  },
  positives: [],
  with: [],
});

const readBy = (...grammars: readonly string[]): MarkerPattern => ({
  form: MarkerForm.TreeSitter,
  grammars,
  query: '(call)',
});

describe('listAskedGrammars', () => {
  it("should ask, with nothing to run, of each grammar the book brings and each of another's its own markers name", () => {
    // Act
    const asked = listAskedGrammars({
      ...ownBook,
      grammars: new Map(
        [
          'go',
          'base/go',
          'base/rust',
        ].map((grammar) => [
          grammar,
          {
            path: 'grammars/file.wasm',
            wasm,
          },
        ]),
      ),
      markers: [
        buildMarker('code.go', readBy('base/go')),
        buildMarker('code.path', {
          form: MarkerForm.Glob,
          globs: [],
        }),
        buildMarker('code.none', undefined),
        buildMarker('base/code.rust', readBy('base/rust')),
      ],
    });

    // Assert
    expect(asked).toStrictEqual([
      {
        question: {
          grammar: 'go',
          queries: [],
          texts: [],
          wasm,
        },
        subject: 'grammars/file.wasm',
      },
      {
        question: {
          grammar: 'base/go',
          queries: [],
          texts: [],
          wasm,
        },
        subject: 'base/go',
      },
    ]);
  });
});
