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

import { describe, expect, it, onTestFinished } from 'bun:test';

import { layerOrder } from '../../../domain/chapter/value-objects';
import { MAX_GRAMMAR_BYTES, readBookFolder } from '../book-folder.adapter';
import { BookFileTooLargeError, MAX_BOOK_FILE_BYTES } from '../errors';

const layFolder = (
  files: Readonly<Record<string, string>>,
  links: Readonly<Record<string, string>> = {},
): string => {
  const folder = mkdtempSync(join(tmpdir(), 'model-book-folder-'));

  onTestFinished(() => {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  });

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
  it('should read each text of the book at any depth, named as asked, and no link, binary file or file of the package beside it', () => {
    // Arrange
    const folder = layFolder(
      {
        'b/.git/chapter.yaml': 'requires: []\n',
        'b/book.yaml': 'id: b\n',
        'b/capabilities/a.md': 'a',
        'b/core/@x/copied/x.png': 'PNG\0',
        'b/core/chapter.yaml': 'requires: []\n',
        'b/implementations/a.md': 'a',
        'b/languages/a.md': 'a',
        'b/platforms/a.md': 'a',
        'b/dist/index.js': 'x'.repeat(MAX_BOOK_FILE_BYTES + 1),
        'b/langauges/@xy/chapter.yaml': 'requires: []\n',
        'b/langauges/@xy/markers.yaml': '[]\n',
        'b/nested/core/chapter.yaml': 'x'.repeat(MAX_BOOK_FILE_BYTES + 1),
        'b/langauges/@xy/chapter.yaml.orig': 'requires: []\n',
        'b/node_modules/@other/chapter.yaml': 'requires: []\n',
        'b/spoons/chapter.yaml': 'requires: []\n',
        'b/package-lock.json': 'x'.repeat(MAX_BOOK_FILE_BYTES + 1),
        'elsewhere/x.yaml': 'x: 1\n',
      },
      {
        'b/core/dependency': '../../elsewhere',
        'b/core/link.yaml': '../book.yaml',
      },
    );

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
          path: 'capabilities/a.md',
          text: 'a',
        },
        {
          path: 'core/chapter.yaml',
          text: 'requires: []\n',
        },
        {
          path: 'implementations/a.md',
          text: 'a',
        },
        {
          path: 'langauges/@xy/chapter.yaml',
          text: 'requires: []\n',
        },
        {
          path: 'languages/a.md',
          text: 'a',
        },
        {
          path: 'platforms/a.md',
          text: 'a',
        },
        {
          path: 'spoons/chapter.yaml',
          text: 'requires: []\n',
        },
      ],
      grammars: [],
      name: './node_modules/b',
    });
  });

  it('should read each grammar whole, and name every other file beside them without its bytes', () => {
    // Arrange
    const folder = layFolder(
      {
        'b/core/grammars/go.wasm': '\0asm',
        'b/core/grammars/README.md': 'a text',
        'b/grammars/Loud.wasm': '\0asm',
        'b/grammars/edge.wasm': 'g'.repeat(MAX_GRAMMAR_BYTES),
        'b/grammars/chapter.yaml': 'requires: []\n',
        'b/book.yaml/chapter.yaml': 'a text',
        'b/tools/chapter.yaml/chapter.yaml': 'a text',
        'b/grammars/go.wasm.md': 'a text',
        'b/grammars/grammars/go.wasm': '\0asm',
        'b/grammars/large.wasm': 'g'.repeat(MAX_GRAMMAR_BYTES + 1),
        'b/grammars/stray.bin': '\0asm',
        'b/grammars/web/chapter.yaml': 'requires: []\n',
        'b/grammars/web/go.wasm': '\0asm',
      },
      {
        'b/grammars/linked.wasm': 'edge.wasm',
      },
    );

    // Act
    const book = readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect({
      files: book?.files.map(({ path }) => path),
      grammars: book?.grammars.map(({ path, wasm }) => [
        path,
        wasm?.byteLength,
      ]),
    }).toStrictEqual({
      files: [
        'core/grammars/README.md',
      ],
      grammars: [
        [
          'core/grammars/go.wasm',
          undefined,
        ],
        [
          'grammars/Loud.wasm',
          undefined,
        ],
        [
          'grammars/chapter.yaml',
          undefined,
        ],
        [
          'grammars/edge.wasm',
          MAX_GRAMMAR_BYTES,
        ],
        [
          'grammars/go.wasm.md',
          undefined,
        ],
        [
          'grammars/grammars/go.wasm',
          undefined,
        ],
        [
          'grammars/large.wasm',
          undefined,
        ],
        [
          'grammars/linked.wasm',
          undefined,
        ],
        [
          'grammars/stray.bin',
          undefined,
        ],
        [
          'grammars/web/chapter.yaml',
          undefined,
        ],
        [
          'grammars/web/go.wasm',
          undefined,
        ],
      ],
    });
  });

  it('should read the book a link to its folder leads to when the folder is one', () => {
    // Arrange
    const folder = layFolder(
      {
        'packages/b/book.yaml': 'id: b\n',
      },
      {
        b: 'packages/b',
      },
    );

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
      grammars: [],
      name: 'b',
    });
  });

  it.each([
    {
      condition: 'when the folder is absent',
      path: 'none',
    },
    {
      condition: 'when a file lies in its place',
      path: 'file',
    },
  ])('should read no book $condition', ({ path }) => {
    // Arrange
    const folder = layFolder({
      file: 'id: b\n',
    });

    // Act
    const book = readBookFolder(join(folder, path), 'b');

    // Assert
    expect(book).toBeUndefined();
  });

  it('should read what lies in each layer of the model', () => {
    // Arrange
    const folder = layFolder(
      Object.fromEntries(
        layerOrder.map((layer) => [
          `${layer}/a.md`,
          'a',
        ]),
      ),
    );

    // Act
    const book = readBookFolder(folder, 'b');

    // Assert
    expect(new Set(book?.files.map(({ path }) => path.split('/')[0]))).toStrictEqual(
      new Set<string | undefined>(layerOrder),
    );
  });

  it('should read a file of the bound whole when it holds that many bytes', () => {
    // Arrange
    const folder = layFolder({
      'b/core/edge.txt': 'e'.repeat(MAX_BOOK_FILE_BYTES),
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
      'b/core/big.txt': 'b'.repeat(MAX_BOOK_FILE_BYTES + 1),
    });

    // Act
    const read = (): unknown => readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(read).toThrow(new BookFileTooLargeError(join(folder, 'b', 'core', 'big.txt')));
  });

  it('should close each file when it reads the book', () => {
    // Arrange
    const folder = layFolder({
      'b/book.yaml': 'id: b\n',
      'b/grammars/go.wasm': '\0asm',
    });
    const before = countOpenFiles();

    // Act
    readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(countOpenFiles()).toBe(before);
  });

  it('should name a link in the place of the grammars, and read nothing it leads to', () => {
    // Arrange
    const folder = layFolder(
      {
        'a/grammars/go.wasm': '\0asm',
        'b/book.yaml': 'id: b\n',
      },
      {
        'b/grammars': '../a/grammars',
      },
    );

    // Act
    const book = readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(book?.grammars).toStrictEqual([
      {
        path: 'grammars',
        wasm: undefined,
      },
    ]);
  });

  it('should enter no folder of the package where no part of a book can lie', () => {
    // Arrange
    const folder = layFolder({
      'artifacts/locked/a.md': 'a',
      'book.yaml': 'id: b\n',
    });
    const locked = join(folder, 'artifacts', 'locked');

    chmodSync(locked, 0o000);

    // Act
    const book = readBookFolder(folder, 'b');

    chmodSync(locked, 0o700);

    // Assert
    expect(book?.files.map(({ path }) => path)).toStrictEqual([
      'book.yaml',
    ]);
  });

  it('should fail when a file of the book cannot be read', () => {
    // Arrange
    const folder = layFolder({
      'b/book.yaml': 'id: b\n',
    });

    chmodSync(join(folder, 'b', 'book.yaml'), 0);

    // Act
    const read = (): unknown => readBookFolder(join(folder, 'b'), 'b');

    // Assert
    expect(read).toThrow(/EACCES/);
  });
});
