import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { BookFileTooLargeError, MAX_BOOK_FILE_BYTES, readBookFolder } from '../book-folder';

interface FolderStart {
  readonly files: Readonly<Record<string, string>>;
  readonly links?: Readonly<Record<string, string>>;
}

const laid: string[] = [];

afterAll(() => {
  for (const folder of laid.splice(0)) {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
});

const layFolder = ({ files, links = {} }: FolderStart): string => {
  const folder = mkdtempSync(join(tmpdir(), 'model-book-folder-'));

  laid.push(folder);

  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), {
      recursive: true,
    });
    writeFileSync(join(folder, path), text, 'utf8');
  }

  for (const [path, target] of Object.entries(links)) {
    symlinkSync(target, join(folder, path));
  }

  return folder;
};

// Why: each descriptor the process holds open is an entry of `/dev/fd`,
// so a file left open shows as one more.
const countOpenFiles = (): number => readdirSync('/dev/fd').length;

describe('readBookFolder', () => {
  it('should read every text of the book at any depth, a link to a file or a folder and a binary file left out, named as asked', () => {
    // Arrange
    const folder = layFolder({
      files: {
        'b/book.yaml': 'id: b\n',
        'b/copied/x.png': 'PNG\0',
        'b/core/chapter.yaml': 'requires: []\n',
        'b/node_modules/.keep': '',
        'elsewhere/x.yaml': 'x: 1\n',
      },
      links: {
        'b/link.yaml': 'book.yaml',
        'b/node_modules/dependency': '../../elsewhere',
      },
    });

    // Act
    const book = readBookFolder(join(folder, 'b'), './node_modules/b');

    // Assert
    expect(book).toStrictEqual({
      files: [
        {
          path: 'book.yaml',
          text: 'id: b\n',
        },
        {
          path: 'core/chapter.yaml',
          text: 'requires: []\n',
        },
        {
          path: 'node_modules/.keep',
          text: '',
        },
      ],
      name: './node_modules/b',
    });
  });

  it('should read the book a link to its folder leads to when the folder is one', () => {
    // Arrange
    const folder = layFolder({
      files: {
        'packages/b/book.yaml': 'id: b\n',
      },
      links: {
        b: 'packages/b',
      },
    });

    // Act
    const book = readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(book).toStrictEqual({
      files: [
        {
          path: 'book.yaml',
          text: 'id: b\n',
        },
      ],
      name: 'b',
    });
  });

  it('should read no book when the folder is absent', () => {
    // Arrange
    const folder = layFolder({
      files: {},
    });

    // Act
    const book = readBookFolder(join(folder, 'none'), 'none');

    // Assert
    expect(book).toBeUndefined();
  });

  it('should read a file of the bound whole when it holds that many bytes', () => {
    // Arrange
    const folder = layFolder({
      files: {
        'b/edge.txt': 'e'.repeat(MAX_BOOK_FILE_BYTES),
      },
    });

    // Act
    const book = readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(book?.files.map(({ text }) => text.length)).toStrictEqual([
      MAX_BOOK_FILE_BYTES,
    ]);
  });

  it('should throw BookFileTooLargeError naming the path when a file holds more than the bound', () => {
    // Arrange
    const folder = layFolder({
      files: {
        'b/big.txt': 'b'.repeat(MAX_BOOK_FILE_BYTES + 1),
      },
    });

    // Act
    const read = (): unknown => readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(read).toThrow(new BookFileTooLargeError(join(folder, 'b', 'big.txt')));
  });

  it('should close each file when it reads the book', () => {
    // Arrange
    const folder = layFolder({
      files: {
        'b/book.yaml': 'id: b\n',
      },
    });
    const before = countOpenFiles();

    // Act
    readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(countOpenFiles()).toBe(before);
  });

  it('should fail when a file of the book cannot be read', () => {
    // Arrange
    const folder = layFolder({
      files: {
        'b/book.yaml': 'id: b\n',
      },
    });

    chmodSync(join(folder, 'b', 'book.yaml'), 0);

    // Act
    const read = (): unknown => readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(read).toThrow(/EACCES/);
  });
});
