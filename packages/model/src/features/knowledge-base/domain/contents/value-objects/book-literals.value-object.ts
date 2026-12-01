import type { ChapterRecord } from '../../chapter/value-objects';
import { MarkerForm } from '../../document/value-objects';
import type { MarkerRecord } from '../../marker/value-objects';
import { MarkerPattern } from '../../marker/value-objects';
import type { ParameterRecord } from '../../parameter/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { listParameterReads } from '../../statement/value-objects';

interface BookLiterals {
  readonly chapters: ReadonlyMap<string, ChapterRecord>;
  readonly markers: readonly MarkerRecord[];
  readonly parameters: ReadonlyMap<string, ParameterRecord>;
  readonly rules: readonly RuleRecord[];
}

interface ParameterValuesQuestion {
  readonly chapters: Iterable<string>;
  readonly isScalar: boolean;
  readonly parameter: string;
}

const listParameterValues = (
  literals: BookLiterals,
  question: ParameterValuesQuestion,
): readonly unknown[] =>
  [
    literals.parameters.get(question.parameter)?.fallback,
    ...[
      ...question.chapters,
    ].map((chapter) => literals.chapters.get(chapter)?.sets.get(question.parameter)?.value),
  ].flatMap((setting) =>
    Array.isArray(setting) && !question.isScalar
      ? setting
      : [
          setting,
        ],
  );

interface LiteralsWhere {
  readonly chapters: Iterable<string>;
  readonly isScalar: boolean;
}

const listParameterWords = (
  literals: BookLiterals,
  parameter: string,
  where: LiteralsWhere,
): ReadonlySet<string> =>
  new Set(
    listParameterValues(literals, {
      ...where,
      parameter,
    })
      .filter((word): word is string => typeof word === 'string' && word.trim() !== '')
      .map((word) => word.trim()),
  );

const listParameterSubjects = (
  literals: BookLiterals,
): ReadonlyMap<string, ReadonlySet<string>> => {
  const subjects = new Map<string, Set<string>>();

  const add = ({
    concept,
    parameter,
  }: {
    readonly concept: string;
    readonly parameter: string;
  }): void => {
    subjects.set(parameter, (subjects.get(parameter) ?? new Set()).add(concept));
  };

  for (const {
    about: { concept },
    statement,
  } of literals.rules) {
    if (concept !== undefined) {
      for (const parameter of listParameterReads(statement)) {
        add({
          parameter,
          concept,
        });
      }
    }
  }

  for (const { concept, pattern } of literals.markers) {
    if (concept !== undefined) {
      for (const parameter of MarkerPattern.listParameterReads(pattern)) {
        add({
          parameter,
          concept,
        });
      }
    }
  }

  return subjects;
};

const listNameParameters = (literals: BookLiterals): ReadonlySet<string> =>
  new Set(
    literals.markers.flatMap((marker) =>
      marker.pattern?.form === MarkerForm.Glob
        ? marker.pattern.globs.flatMap((glob) => [
            ...listParameterReads(glob),
          ])
        : [],
    ),
  );

const BookLiterals = {
  listNameParameters,
  listParameterSubjects,
  listParameterValues,
  listParameterWords,
};

export { BookLiterals };
