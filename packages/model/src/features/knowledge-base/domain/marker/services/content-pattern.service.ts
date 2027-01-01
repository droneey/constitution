import { BookValues } from '../../contents/value-objects';
import { MarkerForm } from '../../document/value-objects';
import type { MarkerRecord, TreeQuery } from '../value-objects';

const renderContent = (
  values: BookValues,
  marker: MarkerRecord,
  pattern: string | undefined,
): string | undefined => {
  const conditions = BookValues.getMarkerConditions(values, marker);

  return pattern === undefined
    ? undefined
    : BookValues.renderPattern(values, pattern, {
        conditions,
        declared: conditions,
        isGlob: false,
      });
};

const listTreeQueries = (
  values: BookValues,
  markers: readonly MarkerRecord[],
): readonly TreeQuery[] =>
  markers.flatMap((marker) => {
    const { pattern } = marker;

    if (
      pattern?.form !== MarkerForm.TreeSitter ||
      pattern.grammars.length === 0 ||
      pattern.query === undefined ||
      pattern.query.trim() === ''
    ) {
      return [];
    }

    const query = renderContent(values, marker, pattern.query);

    return query === undefined
      ? []
      : [
          {
            grammars: pattern.grammars,
            marker: marker.id,
            negatives: marker.negatives,
            positives: marker.positives,
            query,
          },
        ];
  });

export { listTreeQueries, renderContent };
