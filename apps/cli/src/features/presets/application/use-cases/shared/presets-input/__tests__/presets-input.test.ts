import { describe, expect, it } from 'bun:test';

import { ProjectFolder } from '../../../../../domain/shared/value-objects';
import { parsePresetsInput } from '../presets-input';

describe('parsePresetsInput', () => {
  it.each<{
    readonly condition: string;
    readonly options: unknown;
    readonly project: string;
  }>([
    {
      condition: 'when --project names a folder from the working folder',
      options: {
        project: 'p',
      },
      project: '/work/p',
    },
    {
      condition: 'when --project names an absolute folder',
      options: {
        project: '/abs',
      },
      project: '/abs',
    },
    {
      condition: 'when --project is left out',
      options: {},
      project: '/work',
    },
    {
      condition: 'when --project holds no text',
      options: {
        project: true,
      },
      project: '/work',
    },
    {
      condition: 'when no options are given',
      options: undefined,
      project: '/work',
    },
  ])('should read the project folder $condition', ({ options, project }) => {
    // Act
    const input = parsePresetsInput({
      cwd: '/work',
      options,
    });

    // Assert
    expect(input).toStrictEqual({
      project: ProjectFolder.require(project),
    });
  });
});
