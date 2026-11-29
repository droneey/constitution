import type { ReadBook } from '../../book/value-objects';
import type { BookValues } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import type { TreeRun } from '../value-objects';
import { listFixtureFindings } from './fixture-laws.service';
import {
  listAtomFindings,
  listCycleFindings,
  listHostAndEventFindings,
  listRestatedFindings,
  listUnmarkedValueFindings,
} from './marker-laws.service';

interface MarkerQuestion {
  readonly trees: ReadonlyMap<string, TreeRun>;
  readonly values: BookValues;
}

const listMarkerFindings = (
  read: ReadBook,
  { trees, values }: MarkerQuestion,
): readonly Finding[] => [
  ...listFixtureFindings(values, {
    markers: read.markers,
    trees,
  }),
  ...listCycleFindings(values, read.markers),
  ...listRestatedFindings(values, {
    book: read.book?.id,
    markers: read.markers,
  }),
  ...listHostAndEventFindings(values, read.markers),
  ...listUnmarkedValueFindings(values, read.markers),
  ...listAtomFindings(values, {
    defaults: new Map(
      read.parameters.map((parameter) => [
        parameter.id,
        parameter.fallback,
      ]),
    ),
    markers: read.markers,
    sets: read.chapters.flatMap((chapter) =>
      [
        ...chapter.sets,
      ].map(
        ([id, setting]) =>
          [
            id,
            setting.value,
          ] as const,
      ),
    ),
  }),
];

export { listMarkerFindings };
