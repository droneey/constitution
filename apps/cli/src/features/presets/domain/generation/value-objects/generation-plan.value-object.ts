import type {
  CopyReference,
  FileFormat,
  UnitFile,
  WrittenUnit,
  YamlValue,
} from '@droneey/constitution-model';
import { FileBodyKind, PRESETS_FOLDER } from '@droneey/constitution-model';

import { ProjectPath, Refusal, RefusalCode } from '../../shared/value-objects';
import { GeneratedFolders } from './generated-folders.value-object';

const DRONEEY_FOLDER = '.droneey';

interface GeneratedFile {
  readonly content: YamlValue;
  readonly format: FileFormat;
  readonly path: ProjectPath;
  readonly unit: ProjectPath;
}

interface RootFilePlan {
  readonly answer: YamlValue | undefined;
  readonly declined: YamlValue | undefined;
  readonly format: FileFormat;
  readonly path: ProjectPath;
  readonly unit: ProjectPath;
}

interface GenerationPlan {
  readonly generated: readonly GeneratedFile[];
  readonly roots: readonly RootFilePlan[];
}

interface PlanQuestion {
  readonly checkIsExcluded: (path: ProjectPath) => boolean;
  readonly generatedFolders: readonly ProjectPath[];
  readonly readCopy: (unit: ProjectPath, reference: CopyReference) => string | undefined;
  readonly units: readonly WrittenUnit[];
}

enum PlanStatus {
  Planned = 'planned',
  Refused = 'refused',
}

type Planned =
  | {
      readonly status: PlanStatus.Refused;
      readonly refusal: Refusal;
    }
  | {
      readonly status: PlanStatus.Planned;
      readonly plan: GenerationPlan;
    };

enum FileRole {
  Generated = 'generated',
  Refused = 'refused',
  Root = 'root',
}

type ReadFile =
  | {
      readonly code: RefusalCode;
      readonly kind: FileRole.Refused;
      readonly path: string;
    }
  | {
      readonly file: GeneratedFile;
      readonly kind: FileRole.Generated;
    }
  | {
      readonly kind: FileRole.Root;
      readonly plan: RootFilePlan;
    };

interface Reading {
  readonly question: PlanQuestion;
  readonly unit: ProjectPath;
}

const createRefused = (code: RefusalCode, path: string): ReadFile => ({
  code,
  kind: FileRole.Refused,
  path,
});

const readContent = (reading: Reading, file: UnitFile): YamlValue | undefined =>
  file.body.kind === FileBodyKind.Copy
    ? reading.question.readCopy(reading.unit, file.body.copy)
    : file.body.settings;

const readGenerated = (reading: Reading, file: UnitFile, path: ProjectPath): ReadFile => {
  const content = readContent(reading, file);
  const { format } = file;
  const temporaryFolder = GeneratedFolders.buildTemporaryFolder(reading.unit);

  // Why: `.tmp/` is the write's own, so a book sets no path in it.
  if (
    !ProjectPath.checkIsInside({
      folder: GeneratedFolders.buildFolder(reading.unit),
      path,
    }) ||
    path === temporaryFolder ||
    ProjectPath.checkIsInside({
      folder: temporaryFolder,
      path,
    })
  ) {
    return createRefused(RefusalCode.PathOutside, path);
  }

  return content === undefined
    ? createRefused(RefusalCode.Unrenderable, path)
    : {
        file: {
          content,
          format,
          path,
          unit: reading.unit,
        },
        kind: FileRole.Generated,
      };
};

const checkIsOutside = (question: PlanQuestion, path: ProjectPath): boolean =>
  question.checkIsExcluded(path) ||
  question.generatedFolders.some((folder) =>
    ProjectPath.checkIsInside({
      folder,
      path,
    }),
  ) ||
  path.split('/').includes(DRONEEY_FOLDER);

const readRoot = (reading: Reading, file: UnitFile, path: ProjectPath): ReadFile => {
  const content = readContent(reading, file);
  const { format } = file;

  if (checkIsOutside(reading.question, path)) {
    return createRefused(RefusalCode.PathOutside, path);
  }

  return content === undefined
    ? createRefused(RefusalCode.Unrenderable, path)
    : {
        kind: FileRole.Root,
        plan: {
          answer: content,
          declined: undefined,
          format,
          path,
          unit: reading.unit,
        },
      };
};

const readFile = (reading: Reading, file: UnitFile): ReadFile => {
  const path = ProjectPath.join(reading.unit, file.key.path);

  if (path === undefined) {
    return createRefused(RefusalCode.PathOutside, ProjectPath.writeIn(reading.unit, file.key.path));
  }

  return file.key.path.startsWith(`${PRESETS_FOLDER}/`)
    ? readGenerated(reading, file, path)
    : readRoot(reading, file, path);
};

const listWritten = (files: readonly ReadFile[]): readonly string[] =>
  files.flatMap((file) => {
    if (file.kind === FileRole.Generated) {
      return [
        file.file.path,
      ];
    }

    return file.kind === FileRole.Root
      ? [
          file.plan.path,
        ]
      : [];
  });

const listFoldersAbove = (path: string): readonly string[] =>
  path.split('/').map((_name, depth, names) => names.slice(0, depth).join('/'));

const listTwice = (paths: readonly string[]): readonly string[] =>
  Map.groupBy(paths, (path) => path)
    .entries()
    .filter(([, { length }]) => length > 1)
    .map(([path]) => path)
    .toArray();

const listHoldingOthers = (paths: readonly string[]): readonly string[] => {
  const folders = new Set(paths.flatMap(listFoldersAbove));

  return paths.filter((path) => folders.has(path));
};

const checkIsAnswered = (file: ReadFile): boolean =>
  file.kind !== FileRole.Root || file.plan.answer !== undefined;

const findRefusal = (files: readonly ReadFile[]): Refusal | undefined =>
  // Why: a file at a path another file needs as its folder is written over it too,
  // but one only a declined rule names is not written.
  Refusal.createForPaths(RefusalCode.PathWrittenTwice, [
    ...listTwice(listWritten(files)),
    ...listHoldingOthers(listWritten(files.filter(checkIsAnswered))),
  ]) ??
  Refusal.merge(
    files.flatMap((file) =>
      file.kind === FileRole.Refused
        ? [
            Refusal.create(file.code, [
              file.path,
            ]),
          ]
        : [],
    ),
  );

const readDeclined = (reading: Reading, file: UnitFile): readonly RootFilePlan[] => {
  const read = readFile(reading, file);

  return read.kind === FileRole.Root
    ? [
        {
          ...read.plan,
          answer: undefined,
          declined: read.plan.answer,
        },
      ]
    : [];
};

const joinDeclined = (
  files: readonly ReadFile[],
  declined: readonly RootFilePlan[],
): readonly ReadFile[] => {
  const declinedAt = new Map(
    declined.map((plan) => [
      plan.path,
      plan,
    ]),
  );
  const named = new Set(listWritten(files));

  return [
    ...files.map((read): ReadFile => {
      if (read.kind !== FileRole.Root) {
        return read;
      }

      const held = declinedAt.get(read.plan.path);

      return held === undefined
        ? read
        : {
            kind: FileRole.Root,
            plan: {
              ...read.plan,
              declined: held.declined,
            },
          };
    }),
    ...declined
      .filter((plan) => !named.has(plan.path))
      .map(
        (plan): ReadFile => ({
          kind: FileRole.Root,
          plan,
        }),
      ),
  ];
};

const readUnit = (question: PlanQuestion, unit: WrittenUnit): readonly ReadFile[] => {
  const reading = {
    question,
    unit: ProjectPath.require(unit.folder),
  };

  return joinDeclined(
    unit.files.map((file) => readFile(reading, file)),
    unit.declined.flatMap((file) => readDeclined(reading, file)),
  );
};

const create = (question: PlanQuestion): Planned => {
  const files = question.units.flatMap((unit) => readUnit(question, unit));
  const refusal = findRefusal(files);
  const rootPlans = files.flatMap((file) =>
    file.kind === FileRole.Root
      ? [
          file.plan,
        ]
      : [],
  );

  return refusal === undefined
    ? {
        status: PlanStatus.Planned,
        plan: {
          generated: files.flatMap((file) =>
            file.kind === FileRole.Generated
              ? [
                  file.file,
                ]
              : [],
          ),
          roots: rootPlans,
        },
      }
    : {
        status: PlanStatus.Refused,
        refusal,
      };
};

const GenerationPlan = {
  create,
};

export type { GeneratedFile, RootFilePlan };
export { GenerationPlan, PlanStatus };
