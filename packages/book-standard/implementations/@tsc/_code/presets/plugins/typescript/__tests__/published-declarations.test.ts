import { describe, expect, it } from 'bun:test';

import { listEntryFiles } from '../published-declarations.ts';

const unit = '/unit';

describe('listEntryFiles', () => {
  it.each([
    {
      field: 'an `exports` string',
      manifest: {
        exports: './src/index.ts',
      },
    },
    {
      field: 'a subpath of `exports`',
      manifest: {
        exports: {
          '.': './src/index.ts',
          './internal/*': null,
        },
      },
    },
    {
      field: 'nested conditions of `exports`',
      manifest: {
        exports: {
          '.': {
            import: {
              types: './src/index.ts',
            },
          },
        },
      },
    },
    {
      field: 'a fallback array of `exports`',
      manifest: {
        exports: {
          '.': [
            './src/index.ts',
          ],
        },
      },
    },
    {
      field: '`main`',
      manifest: {
        main: './src/index.ts',
      },
    },
    {
      field: 'a `bin` string',
      manifest: {
        bin: './src/index.ts',
      },
    },
    {
      field: 'a `bin` object',
      manifest: {
        bin: {
          a: './src/index.ts',
        },
      },
    },
  ])('should list the file of the project that $field names', ({ manifest }) => {
    // Arrange
    const fileNames = [
      '/unit/src/index.ts',
      '/unit/src/other.ts',
    ];

    // Act
    const entryFiles = listEntryFiles(unit, manifest, fileNames);

    // Assert
    expect(entryFiles).toStrictEqual([
      '/unit/src/index.ts',
    ]);
  });

  it('should list the targets of every field, in the order exports, main, bin', () => {
    // Arrange
    const manifest = {
      bin: {
        a: './src/a.ts',
        b: './src/b.ts',
      },
      exports: {
        '.': './src/index.ts',
        './c': './src/c.ts',
      },
      main: './src/main.ts',
    };
    const fileNames = [
      '/unit/src/a.ts',
      '/unit/src/b.ts',
      '/unit/src/c.ts',
      '/unit/src/index.ts',
      '/unit/src/main.ts',
    ];

    // Act
    const entryFiles = listEntryFiles(unit, manifest, fileNames);

    // Assert
    expect(entryFiles).toStrictEqual([
      '/unit/src/index.ts',
      '/unit/src/c.ts',
      '/unit/src/main.ts',
      '/unit/src/a.ts',
      '/unit/src/b.ts',
    ]);
  });

  it.each([
    {
      source: '/unit/src/index.ts',
      target: './dist/index.js',
    },
    {
      source: '/unit/src/index.ts',
      target: './dist/index.d.ts',
    },
    {
      source: '/unit/src/view.tsx',
      target: './dist/view.js',
    },
    {
      source: '/unit/src/view.tsx',
      target: './dist/view.jsx',
    },
    {
      source: '/unit/src/a/b.mts',
      target: './dist/a/b.mjs',
    },
    {
      source: '/unit/src/a/b.cts',
      target: './dist/a/b.d.cts',
    },
    {
      source: '/unit/src/a/b.ts',
      target: './build/a/b.d.mts',
    },
    {
      source: '/unit/lib/c.js',
      target: './dist/c.cjs',
    },
    {
      source: '/unit/src/a.d.ts.ts',
      target: './dist/a.d.ts.js',
    },
  ])('should map the built target $target back to $source', ({ source, target }) => {
    // Arrange
    const fileNames = [
      '/unit/src/other.ts',
      source,
    ];

    // Act
    const entryFiles = listEntryFiles(
      unit,
      {
        main: target,
      },
      fileNames,
    );

    // Assert
    expect(entryFiles).toStrictEqual([
      source,
    ]);
  });

  it('should list a source module once when its built entry and its declarations both map to it', () => {
    // Arrange
    const manifest = {
      exports: {
        '.': {
          default: './dist/index.js',
          types: './dist/index.d.ts',
        },
      },
    };

    // Act
    const entryFiles = listEntryFiles(unit, manifest, [
      '/unit/src/index.ts',
    ]);

    // Assert
    expect(entryFiles).toStrictEqual([
      '/unit/src/index.ts',
    ]);
  });

  it('should list a target that is a file of the project even when a namesake elsewhere maps to it too', () => {
    // Arrange
    const manifest = {
      main: './src/a.ts',
    };

    // Act
    const entryFiles = listEntryFiles(unit, manifest, [
      '/unit/lib/a.ts',
      '/unit/src/a.ts',
    ]);

    // Assert
    expect(entryFiles).toStrictEqual([
      '/unit/src/a.ts',
    ]);
  });

  it('should refuse a built target that maps back to two source modules', () => {
    // Arrange
    const manifest = {
      main: './dist/a.js',
    };

    // Act
    const listing = (): readonly string[] =>
      listEntryFiles(unit, manifest, [
        '/unit/lib/a.ts',
        '/unit/src/a.ts',
      ]);

    // Assert
    expect(listing).toThrow(
      new Error('The entry ./dist/a.js maps back to more than one source module'),
    );
  });

  it('should list a target that maps back to nothing as it is, for the caller to report', () => {
    // Arrange
    const manifest = {
      main: './dist/gone.js',
    };

    // Act
    const entryFiles = listEntryFiles(unit, manifest, [
      '/unit/src/index.ts',
    ]);

    // Assert
    expect(entryFiles).toStrictEqual([
      '/unit/dist/gone.js',
    ]);
  });

  it('should list every source file a subpath pattern matches, slashes included in its `*`', () => {
    // Arrange
    const manifest = {
      exports: {
        './*': './src/*.ts',
        './a*': './lib/a*.ts',
        './x*x': './lib/x*x.ts',
      },
    };

    // Act
    const entryFiles = listEntryFiles(unit, manifest, [
      '/unit/lib/a.ts',
      '/unit/lib/ab.ts',
      '/unit/lib/b.ts',
      '/unit/lib/x.ts',
      '/unit/lib/xx.ts',
      '/unit/src/a/b.ts',
      '/unit/src/c.ts',
      '/unit/src/d.tsx',
      '/unit/srcx/e.ts',
    ]);

    // Assert
    expect(entryFiles).toStrictEqual([
      '/unit/src/a/b.ts',
      '/unit/src/c.ts',
      '/unit/lib/a.ts',
      '/unit/lib/ab.ts',
      '/unit/lib/xx.ts',
    ]);
  });

  it('should list nothing for a subpath pattern into a build', () => {
    // Arrange
    const manifest = {
      exports: {
        './*': './dist/*.js',
      },
    };

    // Act
    const entryFiles = listEntryFiles(unit, manifest, [
      '/unit/src/a.ts',
    ]);

    // Assert
    expect(entryFiles).toStrictEqual([]);
  });

  it('should skip a target that is no JavaScript or TypeScript module', () => {
    // Arrange
    const manifest = {
      exports: {
        './package.json': './package.json',
        './source-map': './dist/index.js.map',
        './styles.css': './dist/styles.css',
        './types': './dist/index.d.json',
      },
    };

    // Act
    const entryFiles = listEntryFiles(unit, manifest, [
      '/unit/src/index.ts',
    ]);

    // Assert
    expect(entryFiles).toStrictEqual([]);
  });
});
