import { YamlValue } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import type { GlobMarker, Join } from '../join.value-object';
import { createJoin } from '../join.value-object';

const buildGlobMarker = (fields: Partial<GlobMarker>): GlobMarker => ({
  chapter: ChapterId.create('core'),
  concept: 'feature',
  globs: [],
  place: 'core',
  with: [],
  ...fields,
});

// Why: each concept, its markers by their ids, and each marker's globs.
const coreMarkers = readYamlMap(`
  area: { area: ["\${marker.feature}", "!src/features/old/"] }
  bear: { bear: [src/, "\${marker.none}"] }
  bear-first: { bear-first: ["\${marker.none}"] }
  deep: { deep: ["**/a/", "**/a/b/c/"] }
  feature: { feature: [src/features/*/] }
  fence: { fence: ["\${marker.pole}", l/] }
  fenced: { fenced: ["\${marker.area}", "!lib/"] }
  file: { file: ["**/*.md"] }
  fold: { fold: ["\${marker.pair}", x/] }
  gate: { gate-a: ["\${marker.fold}"], gate-b: ["\${marker.fence}"] }
  holes: { holes: [src/, "!src/a/", "!src/b/"] }
  layer: { layer: ["**/domain/", "**/application/"] }
  layer-doc: { layer-doc: ["**/domain/", "**/application/", README.md] }
  loop: { loop: ["\${marker.loop}"] }
  loose: { loose: [src/, "\${marker.loop}"] }
  mix: { mix: ["\${marker.file}"] }
  near: { near: ["**/a/", "**/a/b/"] }
  neg-bear: { neg-bear: ["!\${marker.none}"] }
  neg-none: { neg-none: ["!\${marker.unknown}"] }
  neg-ref: { neg-ref: ["!\${marker.feature}"] }
  nested: { nested: ["\${marker.area}"] }
  none: { none: ["!src/"] }
  outer: { outer: ["\${marker.spread}"] }
  pair: { pair-a: [q/, y/], pair-b: [w/] }
  pole: { pole-a: [a/], pole-b: [b/] }
  pure: { pure: [src/, "!**/*.md"] }
  spread: { spread: [src/a/, lib/**/b/, x.md] }
  tail: { tail: ["**/x/**/", "**/y/"] }
  tier: { tier-a: ["**/c/"], tier-b: ["**/a/c/"], tier-c: ["**/b/"] }
  twin: { twin-a: ["!a/"], twin-b: ["!b/"] }
  twins: { twins: ["\${marker.twin}"] }
`);

const markers: ReadonlyMap<string, GlobMarker> = new Map([
  ...coreMarkers.entries().flatMap(([concept, globsById]) =>
    [
      ...(YamlValue.readAsMap(globsById) ?? []),
    ].map(
      ([id, globs]) =>
        [
          id,
          buildGlobMarker({
            concept,
            globs: YamlValue.listTexts(globs),
          }),
        ] as const,
    ),
  ),
  ...Object.entries({
    'feature-vue': buildGlobMarker({
      globs: [
        'vue/*/',
      ],
      with: [
        'vue',
      ],
    }),
    'feature-web': buildGlobMarker({
      globs: [
        'web/features/*/',
      ],
      place: 'web',
    }),
    module: buildGlobMarker({
      concept: 'module',
      globs: [
        'src/modules/*/',
      ],
      place: 'react',
      with: [
        'core',
      ],
    }),
  }),
]);

const source = {
  kindsOf: (concept: string) =>
    new Set(
      concept === 'module'
        ? [
            concept,
            'unit',
          ]
        : [
            concept,
          ],
    ),
  markers,
};

const join: Join = createJoin({
  ...source,
  scope: new Set([
    'core',
    'react',
  ]),
});

const unscopedJoin: Join = createJoin({
  ...source,
  scope: undefined,
});

export { buildGlobMarker, join, unscopedJoin };
