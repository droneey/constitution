import { PRESETS_FOLDER } from '@droneey/constitution-model';

import { ProjectPath } from '../../shared/value-objects';

const TEMPORARY_FOLDER = '.tmp';

interface ExtraFile {
  readonly path: ProjectPath;
  readonly temporaryFolder: ProjectPath;
}

interface FormerQuestion {
  readonly checkIsExcluded: (path: ProjectPath) => boolean;
  readonly files: readonly ProjectPath[];
  readonly units: readonly string[];
}

interface ExtrasQuestion {
  readonly files: readonly ProjectPath[];
  readonly folders: readonly ProjectPath[];
  readonly generated: ReadonlySet<string>;
  readonly ignored: ReadonlySet<string>;
}

interface FoldersQuestion {
  readonly former: readonly ProjectPath[];
  readonly units: readonly ProjectPath[];
}

const buildPresetsFolder = (unit: ProjectPath): ProjectPath =>
  ProjectPath.requireIn(unit, PRESETS_FOLDER);

const buildTemporaryFolder = (folder: ProjectPath): ProjectPath =>
  ProjectPath.requireIn(folder, TEMPORARY_FOLDER);

const findFolder = (folders: readonly ProjectPath[], path: ProjectPath): ProjectPath | undefined =>
  folders.find((folder) => path.startsWith(`${folder}/`));

const checkIsInTemporaryFolder = (folders: readonly ProjectPath[], path: ProjectPath): boolean =>
  folders.some((folder) => path.startsWith(`${folder}/${TEMPORARY_FOLDER}/`));

const checkIsOwn = (
  question: Pick<ExtrasQuestion, 'folders' | 'generated'>,
  path: ProjectPath,
): boolean => question.generated.has(path) || checkIsInTemporaryFolder(question.folders, path);

// Why: the path is read with a `/` before it,
// so a folder at the root and one deeper are found alike;
// the first `presets.gen` on a path is its folder, a deeper one that folder's file.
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
        unit: ProjectPath.require(path.slice(0, at)),
      };
};

const listFormer = ({ checkIsExcluded, files, units }: FormerQuestion): readonly ProjectPath[] => {
  const current = new Set(units);

  return files.flatMap((path) => {
    const found = findPresetsFolder(path);

    return found === undefined || current.has(found.unit) || checkIsExcluded(found.folder)
      ? []
      : [
          found.folder,
        ];
  });
};

const listFolders = ({ former, units }: FoldersQuestion): readonly ProjectPath[] =>
  [
    ...new Set([
      ...units.map(buildPresetsFolder),
      ...former,
    ]),
  ].toSorted(ProjectPath.compare);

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
            temporaryFolder: buildTemporaryFolder(folder),
          },
        ];
  });

const SyncedFolders = {
  checkIsOwn,
  listExtras,
  listFolders,
  listFormer,
  buildPresetsFolder,
  buildTemporaryFolder,
};

export { SyncedFolders, TEMPORARY_FOLDER };
