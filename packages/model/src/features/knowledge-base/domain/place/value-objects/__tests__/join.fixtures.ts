import { writeVariable } from '../../../document/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { GlobMarker, Join } from '../join.value-object';
import { createJoin } from '../join.value-object';

const CORE = 'core';

const globMarkerOf = (concept: string, globs: readonly string[]): GlobMarker => ({
  chapter: ChapterId.of(CORE),
  concept,
  globs,
  place: CORE,
  with: [],
});

const markers: ReadonlyMap<string, GlobMarker> = new Map<string, GlobMarker>([
  [
    'area',
    globMarkerOf('area', [
      writeVariable('marker.feature'),
      '!src/features/old/',
    ]),
  ],
  [
    'bear',
    globMarkerOf('bear', [
      'src/',
      writeVariable('marker.none'),
    ]),
  ],
  [
    'bear-first',
    globMarkerOf('bear-first', [
      writeVariable('marker.none'),
    ]),
  ],
  [
    'deep',
    globMarkerOf('deep', [
      '**/a/',
      '**/a/b/c/',
    ]),
  ],
  [
    'feature',
    globMarkerOf('feature', [
      'src/features/*/',
    ]),
  ],
  [
    'feature-vue',
    {
      chapter: ChapterId.of(CORE),
      concept: 'feature',
      globs: [
        'vue/*/',
      ],
      place: CORE,
      with: [
        'vue',
      ],
    },
  ],
  [
    'feature-web',
    {
      chapter: ChapterId.of('web'),
      concept: 'feature',
      globs: [
        'web/features/*/',
      ],
      place: 'web',
      with: [],
    },
  ],
  [
    'fence',
    globMarkerOf('fence', [
      writeVariable('marker.pole'),
      'l/',
    ]),
  ],
  [
    'fenced',
    globMarkerOf('fenced', [
      writeVariable('marker.area'),
      '!lib/',
    ]),
  ],
  [
    'file',
    globMarkerOf('file', [
      '**/*.md',
    ]),
  ],
  [
    'fold',
    globMarkerOf('fold', [
      writeVariable('marker.pair'),
      'x/',
    ]),
  ],
  [
    'gate-a',
    globMarkerOf('gate', [
      writeVariable('marker.fold'),
    ]),
  ],
  [
    'gate-b',
    globMarkerOf('gate', [
      writeVariable('marker.fence'),
    ]),
  ],
  [
    'holes',
    globMarkerOf('holes', [
      'src/',
      '!src/a/',
      '!src/b/',
    ]),
  ],
  [
    'layer',
    globMarkerOf('layer', [
      '**/domain/',
      '**/application/',
    ]),
  ],
  [
    'layer-doc',
    globMarkerOf('layer-doc', [
      '**/domain/',
      '**/application/',
      'README.md',
    ]),
  ],
  [
    'loop',
    globMarkerOf('loop', [
      writeVariable('marker.loop'),
    ]),
  ],
  [
    'mix',
    globMarkerOf('mix', [
      writeVariable('marker.file'),
    ]),
  ],
  [
    'module',
    {
      chapter: ChapterId.of('react'),
      concept: 'module',
      globs: [
        'src/modules/*/',
      ],
      place: 'react',
      with: [
        CORE,
      ],
    },
  ],
  [
    'near',
    globMarkerOf('near', [
      '**/a/',
      '**/a/b/',
    ]),
  ],
  [
    'neg-bear',
    globMarkerOf('neg-bear', [
      `!${writeVariable('marker.none')}`,
    ]),
  ],
  [
    'neg-none',
    globMarkerOf('neg-none', [
      `!${writeVariable('marker.unknown')}`,
    ]),
  ],
  [
    'neg-ref',
    globMarkerOf('neg-ref', [
      `!${writeVariable('marker.feature')}`,
    ]),
  ],
  [
    'nested',
    globMarkerOf('nested', [
      writeVariable('marker.area'),
    ]),
  ],
  [
    'none',
    globMarkerOf('none', [
      '!src/',
    ]),
  ],
  [
    'outer',
    globMarkerOf('outer', [
      writeVariable('marker.spread'),
    ]),
  ],
  [
    'pair-a',
    globMarkerOf('pair', [
      'q/',
      'y/',
    ]),
  ],
  [
    'pair-b',
    globMarkerOf('pair', [
      'w/',
    ]),
  ],
  [
    'pole-a',
    globMarkerOf('pole', [
      'a/',
    ]),
  ],
  [
    'pole-b',
    globMarkerOf('pole', [
      'b/',
    ]),
  ],
  [
    'pure',
    globMarkerOf('pure', [
      'src/',
      '!**/*.md',
    ]),
  ],
  [
    'spread',
    globMarkerOf('spread', [
      'src/a/',
      'lib/**/b/',
      'x.md',
    ]),
  ],
  [
    'tail',
    globMarkerOf('tail', [
      '**/x/**/',
      '**/y/',
    ]),
  ],
  [
    'twin-a',
    globMarkerOf('twin', [
      '!a/',
    ]),
  ],
  [
    'twin-b',
    globMarkerOf('twin', [
      '!b/',
    ]),
  ],
  [
    'twins',
    globMarkerOf('twins', [
      writeVariable('marker.twin'),
    ]),
  ],
]);

const kinds: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  [
    'module',
    new Set([
      'module',
      'unit',
    ]),
  ],
]);

const kindsOf = (concept: string): ReadonlySet<string> =>
  kinds.get(concept) ??
  new Set([
    concept,
  ]);

const join: Join = createJoin({
  kindsOf,
  markers,
  scope: new Set([
    CORE,
    'react',
  ]),
});

const unscopedJoin: Join = createJoin({
  kindsOf,
  markers,
  scope: undefined,
});

export { join, unscopedJoin };
