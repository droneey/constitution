import { describe, expect, it } from 'bun:test';

import { ProjectFolder } from '../project-folder.value-object';

describe('ProjectFolder.require', () => {
  it('should keep the folder when it is absolute', () => {
    // Act
    const folder = ProjectFolder.require('/work/p');

    // Assert
    expect(String(folder)).toBe('/work/p');
  });

  it('should fail when the folder is relative', () => {
    // Act
    const required = (): unknown => ProjectFolder.require('work/p');

    // Assert
    expect(required).toThrow(Error);
  });
});
