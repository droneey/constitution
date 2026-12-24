import { describe, expect, it } from 'bun:test';

import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { FileFormat, readFileFormat } from '../unit-file.value-object';

describe('readFileFormat', () => {
  it.each<{
    readonly condition: string;
    readonly format: FileFormat | undefined;
    readonly path: string;
    readonly raw: string;
  }>([
    {
      condition: 'when the name has a known extension',
      format: FileFormat.Yaml,
      path: 'a/b.yml',
      raw: '{}',
    },
    {
      condition: 'when the name has the ini extension',
      format: FileFormat.Ini,
      path: 'setup.ini',
      raw: '{}',
    },
    {
      condition: 'when the name has the jsonc extension',
      format: FileFormat.Jsonc,
      path: 'tsconfig.jsonc',
      raw: '{}',
    },
    {
      condition: 'when the name has the yaml extension',
      format: FileFormat.Yaml,
      path: 'a/b.yaml',
      raw: '{}',
    },
    {
      condition: 'when the extension wins over a format tag',
      format: FileFormat.Toml,
      path: 'pyproject.TOML',
      raw: '!json {}',
    },
    {
      condition: 'when a format tag writes a map under a name with no extension',
      format: FileFormat.Json,
      path: '.swcrc',
      raw: '!json {}',
    },
    {
      condition: 'when the ini tag writes a map under a name with no extension',
      format: FileFormat.Ini,
      path: 'config',
      raw: '!ini {}',
    },
    {
      condition: 'when the json tag writes a list under a name with no extension',
      format: FileFormat.Json,
      path: 'config',
      raw: '!json []',
    },
    {
      condition: 'when a format tag writes a text',
      format: undefined,
      path: '.swcrc',
      raw: '!json x',
    },
    {
      condition: 'when a list lies under a name with no extension',
      format: FileFormat.Lines,
      path: '.gitignore',
      raw: '["dist/"]',
    },
    {
      condition: 'when a list lies under the markdown extension',
      format: FileFormat.Markdown,
      path: 'AGENTS.md',
      raw: '["@PROJECT.md"]',
    },
    {
      condition: 'when a map lies under a name with no extension and no tag',
      format: undefined,
      path: 'Makefile',
      raw: '{}',
    },
    {
      condition: 'when a book file is copied',
      format: FileFormat.Text,
      path: 'plugin.js',
      raw: '!copy copied/plugin.js',
    },
    {
      condition: 'when a book file is copied to a name with a known extension',
      format: FileFormat.Text,
      path: 'rules/no-any.yaml',
      raw: '!copy copied/no-any.yaml',
    },
    {
      condition: 'when only a folder of the path has an extension',
      format: undefined,
      path: 'a.json/Makefile',
      raw: '{}',
    },
    {
      condition: 'when a text lies under another tag',
      format: undefined,
      path: 'NOTICE',
      raw: '!regex x',
    },
  ])('should read the format $format $condition', ({ format, path, raw }) => {
    // Act
    const read = readFileFormat(path, readYaml(raw));

    // Assert
    expect(read).toBe(format);
  });
});
