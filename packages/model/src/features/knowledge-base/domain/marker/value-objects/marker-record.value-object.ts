import { CONTENT_FORMS, MarkerForm } from '../../document/value-objects';
import type { Place } from '../../record/value-objects';
import { checkIsMember } from '../../shared/utils';
import { listParameterReads } from '../../statement/value-objects';

/** What a marker matches by its one form: an event's name, globs, a regex, or a tree-sitter query over its grammars. */
type MarkerPattern =
  | {
      readonly form: MarkerForm.Event;
      readonly name: string | undefined;
    }
  | {
      readonly form: MarkerForm.Glob;
      readonly globs: readonly string[];
    }
  | {
      readonly form: MarkerForm.Regex;
      readonly regex: string | undefined;
    }
  | {
      readonly form: MarkerForm.TreeSitter;
      readonly grammars: readonly string[];
      readonly query: string | undefined;
    };

/**
 * A marker as its `markers.yaml` writes it: its id, concept, host, pattern, fixtures and their counts, the chapters it
 * is read with and its place.
 */
interface MarkerRecord {
  readonly concept: string | undefined;
  readonly fixtureCounts: {
    readonly negatives: number;
    readonly positives: number;
  };
  readonly host: string | undefined;
  readonly id: string;
  readonly negatives: readonly string[];
  readonly pattern: MarkerPattern | undefined;
  readonly place: Place;
  readonly positives: readonly string[];
  readonly with: readonly string[];
}

// Why: a query's grammars are named by their own names, never rendered, so no parameter is read in them.
const listPatternTexts = (pattern: MarkerPattern | undefined): readonly string[] => {
  switch (pattern?.form) {
    case MarkerForm.Event:
      return pattern.name === undefined
        ? []
        : [
            pattern.name,
          ];
    case MarkerForm.Glob:
      return pattern.globs;
    case MarkerForm.Regex:
      return pattern.regex === undefined
        ? []
        : [
            pattern.regex,
          ];
    case MarkerForm.TreeSitter:
      return pattern.query === undefined
        ? []
        : [
            pattern.query,
          ];
    case undefined:
      return [];
  }
};

const MarkerPattern = {
  listParameterReads: (pattern: MarkerPattern | undefined): ReadonlySet<string> =>
    listParameterReads(listPatternTexts(pattern).join('\n')),
  listTexts: listPatternTexts,
};

const MarkerRecord = {
  checkIsContent: (marker: MarkerRecord): boolean =>
    checkIsMember(CONTENT_FORMS, marker.pattern?.form),
};

export { MarkerPattern, MarkerRecord };
