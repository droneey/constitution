import { describe, expect, it } from 'bun:test';

import {
  checkIsPresetFile,
  presetsLayout,
  RENAMED_PRESETS_FOLDER,
} from '../presets-folder.value-object';

describe('checkIsPresetFile', () => {
  it.each<{
    readonly condition: string;
    readonly isPreset: boolean;
    readonly path: string;
  }>([
    {
      condition: 'it lies in the root presets folder',
      isPreset: true,
      path: 'presets/tool.yaml',
    },
    {
      condition: "it lies in a slice's presets folder",
      isPreset: true,
      path: 'languages/@python/_code/presets/python.yaml',
    },
    {
      condition: 'it is a copied file of another format',
      isPreset: false,
      path: 'core/presets/copied/x.toml',
    },
    {
      condition: 'it is a copied YAML file',
      isPreset: false,
      path: 'core/presets/copied/x.yaml',
    },
  ])('should answer $isPreset for $path when $condition', ({ isPreset, path }) => {
    // Act
    const answer = checkIsPresetFile(path);

    // Assert
    expect(answer).toBe(isPreset);
  });
});

describe('RENAMED_PRESETS_FOLDER', () => {
  it('should name a folder in a home folder that no copy of the presets folder matches', () => {
    // Act
    const isCopied = presetsLayout.test(RENAMED_PRESETS_FOLDER);

    // Assert
    expect(isCopied).toBe(false);
    expect(RENAMED_PRESETS_FOLDER).toMatch(/^[\w-]+\/[\w-]+$/);
  });
});
