import { describe, expect, it } from 'bun:test';

import { ProjectPath } from '../project-path.value-object';
import { buildPath } from './project-path.fixtures';

const joinAndWrite = (folder: string, path: string): readonly (string | undefined)[] => {
  const joined = ProjectPath.join(buildPath(folder), path);

  return [
    joined,
    joined === undefined
      ? undefined
      : ProjectPath.writeFrom({
          folder: buildPath(folder),
          path: joined,
        }),
  ];
};

describe('ProjectPath.read', () => {
  it.each<{
    readonly condition: string;
    readonly read: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when it names folders and a file',
      read: 'a/b.json',
      text: 'a/b.json',
    },
    {
      condition: 'when it steps back inside the project',
      read: 'b',
      text: './a/../b/',
    },
    {
      condition: 'when it is the root',
      read: '',
      text: '.',
    },
    {
      condition: 'when it steps out of the project',
      read: undefined,
      text: 'a/../..',
    },
    {
      condition: 'when it starts at the file system root',
      read: undefined,
      text: '/a',
    },
  ])('should read the path $condition', ({ read, text }) => {
    // Act
    const path: string | undefined = ProjectPath.read(text);

    // Assert
    expect(path).toStrictEqual(read);
  });
});

describe('ProjectPath companions', () => {
  it.each<{
    readonly condition: string;
    readonly folder: string;
    readonly isInside: boolean;
    readonly path: string;
  }>([
    {
      condition: 'when the folder is the root',
      folder: '',
      isInside: true,
      path: 'a',
    },
    {
      condition: 'when the path is the folder',
      folder: 'a',
      isInside: false,
      path: 'a',
    },
    {
      condition: 'when the path lies below the folder',
      folder: 'a',
      isInside: true,
      path: 'a/b',
    },
    {
      condition: "when the path only starts with the folder's name",
      folder: 'a',
      isInside: false,
      path: 'ab',
    },
  ])('should tell whether a path lies inside a folder $condition', ({ folder, isInside, path }) => {
    // Act
    const inside = ProjectPath.checkIsInside({
      folder: buildPath(folder),
      path: buildPath(path),
    });

    // Assert
    expect(inside).toBe(isInside);
  });

  it.each<{
    readonly compared: -1 | 0 | 1;
    readonly condition: string;
    readonly left: string;
    readonly right: string;
  }>([
    {
      compared: 0,
      condition: 'when the paths are equal',
      left: 'a',
      right: 'a',
    },
    {
      compared: -1,
      condition: 'when the left comes first by code point',
      left: 'B',
      right: 'a',
    },
    {
      compared: 1,
      condition: 'when the left comes last',
      left: 'b',
      right: 'a',
    },
  ])('should compare paths by code point $condition', ({ compared, left, right }) => {
    // Act
    const order = ProjectPath.compare(buildPath(left), buildPath(right));

    // Assert
    expect(order).toBe(compared);
  });

  it.each<{
    readonly condition: string;
    readonly folder: string;
    readonly joined: string | undefined;
    readonly path: string;
    readonly written: string;
  }>([
    {
      condition: 'when the folder is the root',
      folder: '',
      joined: 'a/b',
      path: 'a/b',
      written: 'a/b',
    },
    {
      condition: "when the folder is a unit's",
      folder: 'u',
      joined: 'u/a',
      path: 'a',
      written: 'a',
    },
  ])(
    'should join a path to its folder and write it back from there $condition',
    ({ folder, joined, path, written: back }) => {
      // Act
      const written = joinAndWrite(folder, path);

      // Assert
      expect(written).toStrictEqual([
        joined,
        back,
      ]);
    },
  );
});

describe('ProjectPath.require', () => {
  it("should fail when a path built from the project's own paths would leave it", () => {
    // Act
    const requirePath = (): unknown => ProjectPath.requireIn(buildPath('a'), '../../b');

    // Assert
    expect(requirePath).toThrow();
  });
});
