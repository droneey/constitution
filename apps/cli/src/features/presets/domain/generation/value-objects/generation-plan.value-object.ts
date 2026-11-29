import type {
  CopyReference,
  FileFormat,
  UnitFile,
  WrittenUnit,
  YamlValue,
} from '@droneey/constitution-model';
import { FileBodyKind, PRESETS_FOLDER } from '@droneey/constitution-model';

import { DEFAULT_TAG, ProjectPath, Tree } from '../../shared/value-objects';
import { Refusal, RefusalCode } from './refusal.value-object';
import { SyncedFolders, TEMP_FOLDER } from './synced-folders.value-object';

/** A file held whole under a unit's `presets.gen/`: its path, format, what it holds, and the unit that writes it. */
interface GeneratedFile {
  readonly content: YamlValue;
  readonly format: FileFormat;
  readonly path: ProjectPath;
  readonly unit: ProjectPath;
}

/**
 * A project's own file the books set leaves in: its path and format, what the books set now with each `!default`
 * tagged (`B` and `D`; none when only declined rules name the file), what they would set with no rule `off` (`X`;
 * none when no book would), and the unit it is written through (CLI-PRESETS-DESIGN §3).
 */
interface RootFilePlan {
  readonly answer: YamlValue | undefined;
  readonly declined: YamlValue | undefined;
  readonly format: FileFormat;
  readonly path: ProjectPath;
  readonly unit: ProjectPath;
}

/** What one write makes: the generated files and the root files. */
interface GenerationPlan {
  readonly generated: readonly GeneratedFile[];
  readonly roots: readonly RootFilePlan[];
}

/** What a plan is made of: the units' files, the synced folders, and how to read data. */
interface PlanQuestion {
  readonly checkIsUnderData: (path: ProjectPath) => boolean;
  readonly readCopy: (reference: CopyReference) => string | undefined;
  readonly syncedFolders: readonly ProjectPath[];
  readonly units: readonly WrittenUnit[];
}

/** A plan, or the refusal that stops it. */
type Planned =
  | {
      readonly isPlanned: false;
      readonly refusal: Refusal;
    }
  | {
      readonly isPlanned: true;
      readonly plan: GenerationPlan;
    };

/** What a unit's file is to a write, each member's value its name. */
enum FileRole {
  Generated = 'generated',
  Refused = 'refused',
  Root = 'root',
}

/** A unit's file, read: generated, a root file, or refused with its code and the path it names. */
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

const checkHoldsDefault = (node: YamlValue): boolean => {
  const keyed = Tree.readKeyedItem(node);

  if (keyed !== undefined) {
    return checkHoldsDefault(keyed.item);
  }

  if (Tree.readDefault(node) !== undefined) {
    return true;
  }

  if (Array.isArray(node)) {
    return node.some(checkHoldsDefault);
  }

  return (
    node instanceof Map &&
    [
      ...node.values(),
    ].some(checkHoldsDefault)
  );
};

interface Reading {
  readonly question: PlanQuestion;
  readonly unit: ProjectPath;
}

const refused = (code: RefusalCode, path: string): ReadFile => ({
  code,
  kind: FileRole.Refused,
  path,
});

const readContent = (reading: Reading, file: UnitFile): YamlValue | undefined =>
  file.body.kind === FileBodyKind.Copy
    ? reading.question.readCopy(file.body.copy)
    : file.body.settings;

const readGenerated = (reading: Reading, file: UnitFile, path: ProjectPath): ReadFile => {
  const folder = SyncedFolders.presetsFolderOf(reading.unit);
  const content = readContent(reading, file);
  const { format } = file;

  if (!path.startsWith(`${folder}/`)) {
    return refused(RefusalCode.PathOutside, path);
  }

  if (path.startsWith(`${folder}/${TEMP_FOLDER}/`)) {
    return refused(RefusalCode.PathWrittenTwice, path);
  }

  if (file.body.kind === FileBodyKind.Default || checkHoldsDefault(content)) {
    return refused(RefusalCode.DefaultUnderPresets, path);
  }

  return content === undefined
    ? refused(RefusalCode.Unrenderable, path)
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

// Why: a root path stays inside the project, outside every unit's `data`, every synced folder and `.droneey/` (V#7).
const checkIsOutside = (question: PlanQuestion, path: ProjectPath): boolean =>
  question.checkIsUnderData(path) ||
  question.syncedFolders.some((folder) => ProjectPath.checkIsInside(path, folder)) ||
  path.split('/').includes('.droneey');

const readRoot = (reading: Reading, file: UnitFile, path: ProjectPath): ReadFile => {
  const content = readContent(reading, file);
  const { format } = file;

  if (checkIsOutside(reading.question, path)) {
    return refused(RefusalCode.PathOutside, path);
  }

  return content === undefined
    ? refused(RefusalCode.Unrenderable, path)
    : {
        kind: FileRole.Root,
        plan: {
          answer:
            file.body.kind === FileBodyKind.Default
              ? {
                  tag: DEFAULT_TAG,
                  value: content,
                }
              : content,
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
    return refused(
      RefusalCode.PathOutside,
      reading.unit === '' ? file.key.path : `${reading.unit}/${file.key.path}`,
    );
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

const listTwice = (paths: readonly string[]): readonly string[] =>
  paths.filter((path, index) => paths.indexOf(path) !== index);

const listRefusals = (files: readonly ReadFile[]): Refusal | undefined => {
  const twice = listTwice(listWritten(files));
  const refusals = files.flatMap((file) =>
    file.kind === FileRole.Refused
      ? [
          file,
        ]
      : [],
  );
  const [first] = refusals;

  if (twice.length > 0) {
    return Refusal.of(RefusalCode.PathWrittenTwice, twice);
  }

  return first === undefined
    ? undefined
    : Refusal.of(
        first.code,
        refusals.filter(({ code }) => code === first.code).map(({ path }) => path),
      );
};

// Why: a declined file is read as the unit's root file it would be; its generated files are the synced folder's, and
// a declined path a write could not take is left alone, since only a plan of `files` writes.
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

// Why: a unit names a root path in `files`, in `declined`, or in both, which is one plan of its, never a path written
// twice; the books' format wins (CLI-PRESETS-DESIGN §2, "A plan exists for every root path in `files` or `declined`").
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
      const held = read.kind === FileRole.Root ? declinedAt.get(read.plan.path) : undefined;

      return read.kind === FileRole.Root && held !== undefined
        ? {
            kind: FileRole.Root,
            plan: {
              ...read.plan,
              declined: held.declined,
            },
          }
        : read;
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
  const folder = ProjectPath.read(unit.folder);

  if (folder === undefined) {
    return [];
  }

  const reading = {
    question,
    unit: folder,
  };

  return joinDeclined(
    unit.files.map((file) => readFile(reading, file)),
    unit.declined.flatMap((file) => readDeclined(reading, file)),
  );
};

/**
 * Plans one write from what the units' files hold: a file under a unit's `presets.gen/` is generated, any other is a
 * root file planned from `files` and `declined` together; it refuses a path written
 * twice, a path outside where it may lie, a `!default` under `presets.gen/`, and a file no format can write.
 */
const of = (question: PlanQuestion): Planned => {
  const files = question.units.flatMap((unit) => readUnit(question, unit));
  const refusal = listRefusals(files);
  const rootPlans = files.flatMap((file) =>
    file.kind === FileRole.Root
      ? [
          file.plan,
        ]
      : [],
  );

  return refusal === undefined
    ? {
        isPlanned: true,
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
        isPlanned: false,
        refusal,
      };
};

const GenerationPlan = {
  of,
  tempFolderOf: (unit: ProjectPath): ProjectPath =>
    SyncedFolders.tempFolderOf(SyncedFolders.presetsFolderOf(unit)),
};

export type { GeneratedFile, RootFilePlan };
export { GenerationPlan };
