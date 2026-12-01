import { checkIsLayer, Layer } from '../../chapter/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, FindingReason, LawFamily } from '../../finding/value-objects';
import { BOOK_PRESETS_FOLDER } from '../../preset/value-objects';
import { Place } from '../../record/value-objects';
import { compareCodePoints } from '../../shared/utils';
import { ChapterId, coreChapter } from '../../shelf/value-objects';
import type { BookFileAt, BookTree, ChapterFolder } from '../value-objects';
import {
  BOOK_FILE,
  CHAPTER_FILE,
  CHAPTER_MARK,
  FileRole,
  placeFiles,
  RULE_EXTENSION,
  RULES_FOLDER,
  SLICE_MARK,
} from '../value-objects';

interface Folder {
  readonly files: Set<string>;
  readonly folders: Set<string>;
}

interface Walk {
  readonly chapters: Map<ChapterId, ChapterFolder>;
  readonly files: BookFileAt[];
  readonly findings: Finding[];
  readonly folders: ReadonlyMap<string, Folder>;
}

const join = (folder: string, name: string): string => `${folder}/${name}`;

const listFolders = (paths: readonly string[]): ReadonlyMap<string, Folder> => {
  const folders = new Map<string, Folder>();

  const getFolder = (path: string): Folder => {
    const found = folders.get(path) ?? {
      files: new Set<string>(),
      folders: new Set<string>(),
    };

    folders.set(path, found);

    return found;
  };

  for (const path of paths) {
    const parts = path.split('/');

    parts.forEach((part, index) => {
      const parent = parts.slice(0, index).join('/');

      if (index === parts.length - 1) {
        getFolder(parent).files.add(part);
      } else {
        getFolder(parent).folders.add(part);
      }
    });
  }

  return folders;
};

const sortNames = (names: Iterable<string>): string[] =>
  [
    ...names,
  ]
    .filter((name) => !name.startsWith('.'))
    .sort(compareCodePoints);

const createTreeFinding = (
  code: FindingCode,
  subject: string,
  detail: readonly string[] = [],
): Finding =>
  createFinding(LawFamily.Books, code, {
    detail,
    subject,
  });

const getFolder = (walk: Walk, path: string): Folder =>
  walk.folders.get(path) ?? {
    files: new Set(),
    folders: new Set(),
  };

const checkIsPlaceFile = (name: string): boolean => placeFiles.has(name);

const checkIsChapterName = (name: string): boolean =>
  name.startsWith(CHAPTER_MARK) && name.length > 1;

const checkHoldsChapter = (walk: Walk, path: string): boolean =>
  getFolder(walk, path).files.has(CHAPTER_FILE) ||
  [
    ...getFolder(walk, path).folders,
  ].some(
    (name) =>
      name.startsWith(CHAPTER_MARK) && getFolder(walk, join(path, name)).files.has(CHAPTER_FILE),
  );

const readPlaceFiles = (walk: Walk, place: Place, path: string): void => {
  for (const [name, role] of placeFiles) {
    if (getFolder(walk, path).files.has(name)) {
      walk.files.push({
        path: join(path, name),
        place,
        role,
      });
    } else {
      walk.findings.push(
        createTreeFinding(FindingCode.RecordFileMissing, Place.getName(place), [
          name,
        ]),
      );
    }
  }
};

const readRules = (walk: Walk, place: Place, path: string): void => {
  const folder = getFolder(walk, path);

  for (const name of sortNames(folder.files)) {
    if (name.endsWith(RULE_EXTENSION)) {
      walk.files.push({
        path: join(path, name),
        place,
        role: FileRole.Rule,
      });
    } else {
      walk.findings.push(createTreeFinding(FindingCode.NotRuleFile, join(path, name)));
    }
  }

  for (const name of sortNames(folder.folders)) {
    walk.findings.push(createTreeFinding(FindingCode.NotRuleFile, join(path, name)));
  }
};

const readPresets = (walk: Walk, place: Place, path: string): void => {
  const folder = getFolder(walk, path);

  for (const name of sortNames(folder.files)) {
    walk.files.push({
      path: join(path, name),
      place,
      role: FileRole.Preset,
    });
  }

  for (const name of sortNames(folder.folders)) {
    readPresets(walk, place, join(path, name));
  }
};

const readSlice = (walk: Walk, place: Place, path: string): void => {
  const folder = getFolder(walk, path);

  readPlaceFiles(walk, place, path);

  for (const name of sortNames(folder.files).filter((found) => !checkIsPlaceFile(found))) {
    walk.findings.push(
      createTreeFinding(FindingCode.UnknownFile, join(path, name), [
        FindingReason.FileOutsideLayout,
      ]),
    );
  }

  for (const name of sortNames(folder.folders)) {
    if (name === RULES_FOLDER) {
      readRules(walk, place, join(path, name));
    } else if (name === BOOK_PRESETS_FOLDER) {
      readPresets(walk, place, join(path, name));
    } else {
      walk.findings.push(
        createTreeFinding(FindingCode.UnknownFolder, join(path, name), [
          FindingReason.FolderInSlice,
        ]),
      );
    }
  }
};

interface LevelAt {
  readonly chain: readonly ChapterId[];
  readonly layer: Layer;
  readonly path: string;
}

const readLevelFolder = (walk: Walk, level: LevelAt, name: string): void => {
  const full = join(level.path, name);
  const chapter = level.chain.at(-1) ?? coreChapter;

  if (name.startsWith(SLICE_MARK)) {
    readSlice(
      walk,
      {
        chapter,
        slice: name,
      },
      full,
    );
  } else if (name === BOOK_PRESETS_FOLDER) {
    readPresets(
      walk,
      {
        chapter,
        slice: undefined,
      },
      full,
    );
  } else if (checkIsChapterName(name) && level.chain.length === 0) {
    walk.findings.push(createTreeFinding(FindingCode.ChapterInCore, full));
  } else if (checkIsChapterName(name)) {
    readLevel(walk, {
      chain: [
        ...level.chain,
        ChapterId.create(name.slice(1)),
      ],
      layer: level.layer,
      path: full,
    });
  } else {
    walk.findings.push(
      createTreeFinding(FindingCode.UnknownFolder, full, [
        name === RULES_FOLDER ? FindingReason.RulesOutsideSlice : FindingReason.NotChapterOrSlice,
      ]),
    );
  }
};

function readLevel(walk: Walk, level: LevelAt): void {
  const chapter = level.chain.at(-1) ?? coreChapter;
  const known = walk.chapters.get(chapter);

  if (level.chain.length > 0 && known !== undefined) {
    walk.findings.push(
      createFinding(LawFamily.Records, FindingCode.DuplicateId, {
        detail: [
          level.path,
          known.folder,
        ],
        subject: chapter,
      }),
    );

    return;
  }

  if (level.chain.length > 0) {
    walk.chapters.set(chapter, {
      folder: level.path,
      layer: level.layer,
      parent: level.chain.at(-2),
    });
  }

  const folder = getFolder(walk, level.path);
  const place: Place = {
    chapter,
    slice: undefined,
  };

  if (!folder.files.has(CHAPTER_FILE)) {
    walk.findings.push(
      createTreeFinding(FindingCode.ChapterRecordMissing, chapter, [
        level.path,
      ]),
    );
  }

  readPlaceFiles(walk, place, level.path);

  for (const name of sortNames(folder.files)) {
    if (name === CHAPTER_FILE) {
      walk.files.push({
        path: join(level.path, name),
        place,
        role: FileRole.Chapter,
      });
    } else if (!checkIsPlaceFile(name)) {
      walk.findings.push(
        createTreeFinding(FindingCode.UnknownFile, join(level.path, name), [
          FindingReason.FileOutsideLayout,
        ]),
      );
    }
  }

  for (const name of sortNames(folder.folders)) {
    readLevelFolder(walk, level, name);
  }
}

const readLayer = (walk: Walk, layer: Layer): void => {
  const folder = getFolder(walk, layer);

  for (const name of sortNames(folder.files)) {
    walk.findings.push(
      createTreeFinding(FindingCode.UnknownFile, join(layer, name), [
        FindingReason.FileOutsideLayout,
      ]),
    );
  }

  for (const name of sortNames(folder.folders)) {
    if (checkIsChapterName(name)) {
      readLevel(walk, {
        chain: [
          ChapterId.create(name.slice(1)),
        ],
        layer,
        path: join(layer, name),
      });
    } else {
      walk.findings.push(
        createTreeFinding(FindingCode.UnknownFolder, join(layer, name), [
          FindingReason.NotChapter,
        ]),
      );
    }
  }
};

const readBookTree = (name: string, paths: readonly string[]): BookTree => {
  const walk: Walk = {
    chapters: new Map(),
    files: [],
    findings: [],
    folders: listFolders(paths),
  };

  if (paths.includes(BOOK_FILE)) {
    walk.files.push({
      path: BOOK_FILE,
      place: {
        chapter: coreChapter,
        slice: undefined,
      },
      role: FileRole.Book,
    });
  } else {
    walk.findings.push(createTreeFinding(FindingCode.BookRecordMissing, name));
  }

  for (const top of sortNames(getFolder(walk, '').folders)) {
    if (top === Layer.Core) {
      readLevel(walk, {
        chain: [],
        layer: Layer.Core,
        path: top,
      });
    } else if (checkIsLayer(top)) {
      readLayer(walk, top);
    } else if (checkHoldsChapter(walk, top)) {
      walk.findings.push(
        createTreeFinding(FindingCode.UnknownFolder, top, [
          FindingReason.NotLayer,
        ]),
      );
    }
  }

  return {
    chapters: walk.chapters,
    files: walk.files,
    findings: walk.findings,
  };
};

export { readBookTree };
