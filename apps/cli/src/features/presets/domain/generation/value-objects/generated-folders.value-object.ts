import { PRESETS_FOLDER } from '@droneey/constitution-model';

import { ProjectPath } from '../../shared/value-objects';

const TEMPORARY_FOLDER = '.tmp';

interface ExtraFile {
  readonly path: ProjectPath;
  readonly temporaryFolder: ProjectPath;
}

interface FoldersQuestion {
  readonly checkIsPassedOver: (folder: ProjectPath) => boolean;
  readonly files: readonly ProjectPath[];
  readonly units: readonly ProjectPath[];
}

interface ExtrasQuestion {
  readonly files: readonly ProjectPath[];
  readonly folders: readonly ProjectPath[];
  readonly generated: ReadonlySet<string>;
  readonly ignored: ReadonlySet<string>;
}

const buildFolder = (unit: ProjectPath): ProjectPath => ProjectPath.requireIn(unit, PRESETS_FOLDER);

const buildTemporaryFolderIn = (folder: ProjectPath): ProjectPath =>
  ProjectPath.requireIn(folder, TEMPORARY_FOLDER);

const findFolder = (folders: readonly ProjectPath[], path: ProjectPath): ProjectPath | undefined =>
  folders.find((folder) =>
    ProjectPath.checkIsInside({
      folder,
      path,
    }),
  );

const checkIsOwn = (
  question: Pick<ExtrasQuestion, 'folders' | 'generated'>,
  path: ProjectPath,
): boolean =>
  question.generated.has(path) ||
  findFolder(question.folders.map(buildTemporaryFolderIn), path) !== undefined;

// Why: the path is read with a `/` before it,
// so a folder at the root and one deeper are found alike;
// the first `presets.gen` on a path is its folder, a deeper one that folder's file.
const findGeneratedFolder = (path: ProjectPath): ProjectPath | undefined => {
  const at = `/${path}`.indexOf(`/${PRESETS_FOLDER}/`);

  return at < 0 ? undefined : ProjectPath.require(path.slice(0, at + PRESETS_FOLDER.length));
};

// Why: a folder a unit left behind when its declaration went is still the write's to empty.
const list = ({ checkIsPassedOver, files, units }: FoldersQuestion): readonly ProjectPath[] => {
  const listed = new Set(files.map(findGeneratedFolder).filter((folder) => folder !== undefined));

  return [
    ...new Set([
      ...units.map(buildFolder),
      ...listed.values().filter((folder) => !checkIsPassedOver(folder)),
    ]),
  ].toSorted(ProjectPath.compare);
};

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
            temporaryFolder: buildTemporaryFolderIn(folder),
          },
        ];
  });

const GeneratedFolders = {
  buildFolder,
  buildTemporaryFolderIn,
  buildTemporaryFolder: (unit: ProjectPath): ProjectPath =>
    buildTemporaryFolderIn(buildFolder(unit)),
  checkIsOwn,
  list,
  listExtras,
};

export { GeneratedFolders };
