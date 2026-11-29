import { PRESETS_FOLDER } from '@droneey/constitution-model';

import { ProjectPath } from '../../shared/value-objects';

/** The folder inside a unit's `presets.gen/` where its files are written before they are renamed into place. */
const TEMP_FOLDER = '.tmp';

/** A file a synced folder holds that nothing generates: its path, and the `.tmp/` it is removed by. */
interface ExtraFile {
  readonly path: ProjectPath;
  readonly tempFolder: ProjectPath;
}

/** What tells a former unit's folder: the files git lists, the current units' folders, and how to read `data`. */
interface FormerQuestion {
  readonly checkIsUnderData: (path: ProjectPath) => boolean;
  readonly files: readonly ProjectPath[];
  readonly units: readonly string[];
}

/** What tells a synced folder's extras: its files, the folders, the generated paths, and what git ignores. */
interface ExtrasQuestion {
  readonly files: readonly ProjectPath[];
  readonly folders: readonly ProjectPath[];
  readonly generated: ReadonlySet<string>;
  readonly ignored: ReadonlySet<string>;
}

const presetsFolderOf = (unit: ProjectPath): ProjectPath =>
  ProjectPath.requireIn(unit, PRESETS_FOLDER);

const tempFolderOf = (folder: ProjectPath): ProjectPath =>
  ProjectPath.requireIn(folder, TEMP_FOLDER);

const findFolder = (folders: readonly ProjectPath[], path: ProjectPath): ProjectPath | undefined =>
  folders.find((folder) => path.startsWith(`${folder}/`));

const checkIsTemp = (folders: readonly ProjectPath[], path: ProjectPath): boolean =>
  folders.some((folder) => path.startsWith(`${folder}/${TEMP_FOLDER}/`));

// Why: the CLI's own names, its generated files and `.tmp/`, count whatever git ignores (Quint D1, D4).
const checkIsOwn = (
  question: Pick<ExtrasQuestion, 'folders' | 'generated'>,
  path: ProjectPath,
): boolean => question.generated.has(path) || checkIsTemp(question.folders, path);

// Why: the path is read with a `/` before it, so a folder at the root and one deeper are found alike; the first
// `presets.gen` on a path is its folder, a deeper one that folder's file (Q#12).
const findPresetsFolder = (
  path: ProjectPath,
):
  | {
      readonly folder: ProjectPath;
      readonly unit: ProjectPath;
    }
  | undefined => {
  const at = `/${path}`.indexOf(`/${PRESETS_FOLDER}/`);

  return at < 0
    ? undefined
    : {
        folder: ProjectPath.require(path.slice(0, at + PRESETS_FOLDER.length)),
        unit: ProjectPath.require(path.slice(0, Math.max(at - 1, 0))),
      };
};

// Why: a former unit's folder is a listed `presets.gen` with no unit beside its `.droneey/`, outside every unit's
// `data` (§1 #9; R#2).
const listFormer = ({ checkIsUnderData, files, units }: FormerQuestion): readonly ProjectPath[] => {
  const current = new Set(units);

  return files.flatMap((path) => {
    const found = findPresetsFolder(path);

    return found === undefined || current.has(found.unit) || checkIsUnderData(found.folder)
      ? []
      : [
          found.folder,
        ];
  });
};

/** The synced folders: every current unit's `presets.gen`, and every former unit's, once each, by code point. */
const listFolders = (
  units: readonly ProjectPath[],
  former: readonly ProjectPath[],
): readonly ProjectPath[] =>
  [
    ...new Set([
      ...units.map(presetsFolderOf),
      ...former,
    ]),
  ].toSorted(ProjectPath.compare);

// Why: a synced folder's file nothing generates goes, a link and a leftover of an older layout among them, unless git
// ignores it and it is no name of the CLI's own (V#11).
const listExtras = (question: ExtrasQuestion): readonly ExtraFile[] =>
  question.files.flatMap((path) => {
    const folder = findFolder(question.folders, path);
    const isKept =
      (question.ignored.has(path) && !checkIsOwn(question, path)) || question.generated.has(path);

    return isKept || folder === undefined
      ? []
      : [
          {
            path,
            tempFolder: tempFolderOf(folder),
          },
        ];
  });

const SyncedFolders = {
  checkIsOwn,
  listExtras,
  listFolders,
  listFormer,
  presetsFolderOf,
  tempFolderOf,
};

export { SyncedFolders, TEMP_FOLDER };
