import type { ReadBook } from '../../book/value-objects';
import type { Contents } from '../../contents/value-objects';
import { getRuleName } from '../../contents/value-objects';
import { findValuesInForce, Tighten } from '../../parameter/value-objects';
import { Level } from '../../rule/value-objects';
import { checkIsRuleBound, getHeldChapters } from '../../scope/services';
import type { Binding, DeclarationRecord } from '../value-objects';
import { Declaration } from '../value-objects';
import { readDeclaredBooks } from './declared-books.service';

const listBoundRules = (contents: Contents, declaration: Declaration): Binding['rules'] => {
  const lowered = new Set(declaration.lowered.map((override) => override.rule));

  return [
    ...contents.rules,
  ].flatMap(([rule, facts]) => {
    const placed = contents.records.get(getRuleName(rule))?.placed;

    return placed !== undefined &&
      checkIsRuleBound(contents.shelf, declaration, {
        id: rule,
        placed,
      })
      ? [
          {
            level:
              lowered.has(rule) ||
              Declaration.checkIsAmong(declaration.loweredChapters, {
                book: placed.book,
                chapter: placed.home,
              })
                ? Level.Should
                : facts.level,
            rule,
          },
        ]
      : [];
  });
};

const listBinding = (record: DeclarationRecord, library: readonly ReadBook[]): Binding => {
  const { contents } = readDeclaredBooks(record, library);
  const declaration = Declaration.create(record);
  const rules = listBoundRules(contents, declaration);
  const bound = new Set(rules.map(({ rule }) => rule));
  const held = getHeldChapters(contents.shelf, declaration);
  const boundFacts = [
    ...contents.rules,
  ].filter(([rule]) => bound.has(rule));
  const read = new Set(
    [
      ...contents.rules.values(),
    ].flatMap((facts) => [
      ...facts.parameters,
    ]),
  );

  return {
    rules,
    targetsUnbound: boundFacts.flatMap(([rule, facts]) =>
      [
        ...facts.tightens,
      ]
        .filter((target) => contents.rules.has(target) && !bound.has(target))
        .map(
          (target) =>
            [
              rule,
              target,
            ] as const,
        ),
    ),
    tightens: boundFacts.flatMap(([rule, facts]) =>
      [
        ...facts.tightens,
      ]
        .filter((target) => bound.has(target))
        .map(
          (target) =>
            [
              rule,
              target,
            ] as const,
        ),
    ),
    values: [
      ...read,
    ].flatMap((parameterId) => {
      const parameter = contents.parameters.get(parameterId);

      if (
        parameter === undefined ||
        (parameter.tighten !== Tighten.Lower && parameter.tighten !== Tighten.Higher)
      ) {
        return [];
      }

      // Why: read over the whole declaration, every declared setter reaches the reader.
      return findValuesInForce(contents.shelf, {
        concepts: contents.homes,
        conditions: held,
        declared: held,
        parameter,
        path: undefined,
        // Why: the declared books' contents hold only their own setters.
        // Stryker disable next-line ArrayDeclaration: the mutant's text is no setter of a declared chapter
        setters: contents.settings.get(parameterId) ?? [],
      }).map((strictest) => ({
        parameter: parameterId,
        value: strictest,
      }));
    }),
  };
};

export { listBinding, listBoundRules };
