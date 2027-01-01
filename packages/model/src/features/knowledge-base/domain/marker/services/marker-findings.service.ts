import type { ReadBook } from '../../book/value-objects';
import type { BookValues } from '../../contents/value-objects';
import type { Finding } from '../../finding/value-objects';
import {
  listAtomFindings,
  listCycleFindings,
  listHostAndEventFindings,
  listRestatedFindings,
  listUnmarkedValueFindings,
} from './marker-laws.service';

const listMarkerFindings = (read: ReadBook, values: BookValues): readonly Finding[] => [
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
