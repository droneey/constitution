import { writeVariable } from '../../../document/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { GlobMarker, Join } from '../join.value-object';
import { createJoin } from '../join.value-object';

const CORE = 'core';

const buildGlobMarker = (concept: string, globs: readonly string[]): GlobMarker => ({
  chapter: ChapterId.create(CORE),
  concept,
  globs,
  place: CORE,
  with: [],
});

const markers: ReadonlyMap<string, GlobMarker> = new Map<string, GlobMarker>([
  [
    'area',
    buildGlobMarker('area', [
      writeVariable('marker.feature'),
      '!src/features/old/',
    ]),
  ],
  [
    'bear',
    buildGlobMarker('bear', [
      'src/',
      writeVariable('marker.none'),
    ]),
  ],
  [
    'bear-first',
    buildGlobMarker('bear-first', [
      writeVariable('marker.none'),
    ]),
  ],
  [
    'deep',
    buildGlobMarker('deep', [
      '**/a/',
      '**/a/b/c/',
    ]),
  ],
  [
    'feature',
    buildGlobMarker('feature', [
      'src/features/*/',
    ]),
  ],
  [
    'feature-vue',
    {
      chapter: ChapterId.create(CORE),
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
      chapter: ChapterId.create('web'),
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
    buildGlobMarker('fence', [
      writeVariable('marker.pole'),
      'l/',
    ]),
  ],
  [
    'fenced',
    buildGlobMarker('fenced', [
      writeVariable('marker.area'),
      '!lib/',
    ]),
  ],
  [
    'file',
    buildGlobMarker('file', [
      '**/*.md',
    ]),
  ],
  [
    'fold',
    buildGlobMarker('fold', [
      writeVariable('marker.pair'),
      'x/',
    ]),
  ],
  [
    'gate-a',
    buildGlobMarker('gate', [
      writeVariable('marker.fold'),
    ]),
  ],
  [
    'gate-b',
    buildGlobMarker('gate', [
      writeVariable('marker.fence'),
    ]),
  ],
  [
    'holes',
    buildGlobMarker('holes', [
      'src/',
      '!src/a/',
      '!src/b/',
    ]),
  ],
  [
    'layer',
    buildGlobMarker('layer', [
      '**/domain/',
      '**/application/',
    ]),
  ],
  [
    'layer-doc',
    buildGlobMarker('layer-doc', [
      '**/domain/',
      '**/application/',
      'README.md',
    ]),
  ],
  [
    'loop',
    buildGlobMarker('loop', [
      writeVariable('marker.loop'),
    ]),
  ],
  [
    'loose',
    buildGlobMarker('loose', [
      'src/',
      writeVariable('marker.loop'),
    ]),
  ],
  [
    'mix',
    buildGlobMarker('mix', [
      writeVariable('marker.file'),
    ]),
  ],
  [
    'module',
    {
      chapter: ChapterId.create('react'),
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
    buildGlobMarker('near', [
      '**/a/',
      '**/a/b/',
    ]),
  ],
  [
    'neg-bear',
    buildGlobMarker('neg-bear', [
      `!${writeVariable('marker.none')}`,
    ]),
  ],
  [
    'neg-none',
    buildGlobMarker('neg-none', [
      `!${writeVariable('marker.unknown')}`,
    ]),
  ],
  [
    'neg-ref',
    buildGlobMarker('neg-ref', [
      `!${writeVariable('marker.feature')}`,
    ]),
  ],
  [
    'nested',
    buildGlobMarker('nested', [
      writeVariable('marker.area'),
    ]),
  ],
  [
    'none',
    buildGlobMarker('none', [
      '!src/',
    ]),
  ],
  [
    'outer',
    buildGlobMarker('outer', [
      writeVariable('marker.spread'),
    ]),
  ],
  [
    'pair-a',
    buildGlobMarker('pair', [
      'q/',
      'y/',
    ]),
  ],
  [
    'pair-b',
    buildGlobMarker('pair', [
      'w/',
    ]),
  ],
  [
    'pole-a',
    buildGlobMarker('pole', [
      'a/',
    ]),
  ],
  [
    'pole-b',
    buildGlobMarker('pole', [
      'b/',
    ]),
  ],
  [
    'pure',
    buildGlobMarker('pure', [
      'src/',
      '!**/*.md',
    ]),
  ],
  [
    'spread',
    buildGlobMarker('spread', [
      'src/a/',
      'lib/**/b/',
      'x.md',
    ]),
  ],
  [
    'tail',
    buildGlobMarker('tail', [
      '**/x/**/',
      '**/y/',
    ]),
  ],
  [
    'tier-a',
    buildGlobMarker('tier', [
      '**/c/',
    ]),
  ],
  [
    'tier-b',
    buildGlobMarker('tier', [
      '**/a/c/',
    ]),
  ],
  [
    'tier-c',
    buildGlobMarker('tier', [
      '**/b/',
    ]),
  ],
  [
    'twin-a',
    buildGlobMarker('twin', [
      '!a/',
    ]),
  ],
  [
    'twin-b',
    buildGlobMarker('twin', [
      '!b/',
    ]),
  ],
  [
    'twins',
    buildGlobMarker('twins', [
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

const listKinds = (concept: string): ReadonlySet<string> =>
  kinds.get(concept) ??
  new Set([
    concept,
  ]);

const join: Join = createJoin({
  kindsOf: listKinds,
  markers,
  scope: new Set([
    CORE,
    'react',
  ]),
});

const unscopedJoin: Join = createJoin({
  kindsOf: listKinds,
  markers,
  scope: undefined,
});

export { join, unscopedJoin };
