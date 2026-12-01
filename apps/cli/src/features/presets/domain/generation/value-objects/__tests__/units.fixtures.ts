import type { BookId, UnitFile, WrittenUnit, YamlValue } from '@droneey/constitution-model';
import { FileBodyKind, FileFormat, FileKeyKind } from '@droneey/constitution-model';

const buildSettings = (
  path: string,
  settings: YamlValue,
  format: FileFormat = FileFormat.Json,
): UnitFile => ({
  body: {
    kind: FileBodyKind.Settings,
    settings,
  },
  format,
  key: {
    kind: FileKeyKind.Path,
    path,
  },
});

const buildCopy = (path: string, book: string, copied: string): UnitFile => ({
  body: {
    copy: {
      // biome-ignore lint/nursery/noUnsafeTypeAssertion: the model brands a book's id only when it reads the book
      book: book as BookId,
      path: copied,
    },
    kind: FileBodyKind.Copy,
  },
  format: FileFormat.Text,
  key: {
    kind: FileKeyKind.Path,
    path,
  },
});

const buildUnit = (
  folder: string,
  files: readonly UnitFile[],
  declined: readonly UnitFile[] = [],
): WrittenUnit => ({
  declined,
  files,
  findings: [],
  folder,
});

export { buildCopy, buildSettings, buildUnit };
