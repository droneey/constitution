import type { YamlValue } from '@droneey/constitution-model';

import type { Difference } from '../../drift/value-objects';
import { DifferenceKind } from '../../drift/value-objects';
import type { GeneratedFile } from '../../generation/value-objects';
import { FindStatus, LeafPath, ProjectPath, Tree } from '../../shared/value-objects';
import { AnswerLeaf } from './answer-leaves.value-object';

interface ShadowQuestion {
  readonly answer: YamlValue | undefined;
  readonly generated: readonly GeneratedFile[];
  readonly path: ProjectPath;
  readonly tree: YamlValue;
  readonly unit: ProjectPath;
}

interface Scan {
  readonly base: LeafPath;
  readonly imported: readonly LeafPath[];
  readonly owned: readonly LeafPath[];
}

const findHoldingMap = (leaf: LeafPath): LeafPath =>
  leaf.slice(
    0,
    leaf.findLastIndex((segment) => 'k' in segment),
  );

const listShadowing = (scan: Scan, node: YamlValue, path: LeafPath): readonly LeafPath[] => {
  const full = [
    ...scan.base,
    ...path,
  ];
  const isOwned = scan.owned.some((leaf) =>
    LeafPath.checkStartsWith({
      path: leaf,
      start: full,
    }),
  );
  const isSet = scan.imported.some((leaf) => LeafPath.writeKey(leaf) === LeafPath.writeKey(path));
  const isBelow = scan.imported.some((leaf) =>
    LeafPath.checkStartsWith({
      path: leaf,
      start: path,
    }),
  );

  if (!isOwned && (isSet || (isBelow && !(node instanceof Map)))) {
    return [
      full,
    ];
  }

  return node instanceof Map
    ? [
        ...node,
      ].flatMap(([key, child]) =>
        listShadowing(scan, child, [
          ...path,
          {
            k: key,
          },
        ]),
      )
    : [];
};

const listImportShadows = (
  question: ShadowQuestion,
  leaf: LeafPath,
  imported: GeneratedFile,
): readonly Difference[] => {
  const base = findHoldingMap(leaf);
  const found = LeafPath.find(question.tree, base);
  const leaves =
    // Stryker disable next-line ConditionalExpression: below a missing map the leaf naming the import is owned, so nothing shadows
    found.status === FindStatus.Found
      ? listShadowing(
          {
            base,
            imported: AnswerLeaf.listLeaves(Tree.materialize(imported.content), []).map(
              ({ path }) => path,
            ),
            owned: AnswerLeaf.listLeaves(question.answer, []).map(({ path }) => path),
          },
          found.value,
          [],
        )
      : [];

  return leaves.length === 0
    ? []
    : [
        {
          imported: imported.path,
          kind: DifferenceKind.Shadowed,
          leaves,
          path: question.path,
        },
      ];
};

const create = (question: ShadowQuestion): readonly Difference[] => {
  const folder = ProjectPath.require(question.path.split('/').slice(0, -1).join('/'));

  return AnswerLeaf.listLeaves(question.answer, []).flatMap(({ path, value: text }) => {
    const named = typeof text === 'string' ? ProjectPath.join(folder, text) : undefined;
    const imported = question.generated.find(
      (file) => file.unit === question.unit && file.path === named,
    );

    return imported === undefined ? [] : listImportShadows(question, path, imported);
  });
};

const ShadowedLeaves = {
  create,
};

export { ShadowedLeaves };
