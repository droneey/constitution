import { describe, expect, it } from 'bun:test';

import { createDefectLog } from '../defect-log';

const OFF_VARIABLE = 'APP_NO_DEFECT_LOG';
const STATE_HOME_VARIABLE = 'XDG_STATE_HOME';
const KNOWN_FOLDER_VARIABLE = 'LOCALAPPDATA';

describe('createDefectLog', () => {
  it.each<{
    readonly condition: string;
    readonly env: Readonly<Record<string, string>>;
    readonly isOn: boolean;
  }>([
    {
      condition: 'when its variable is unset',
      env: {},
      isOn: true,
    },
    {
      condition: 'when its variable is empty',
      env: {
        [OFF_VARIABLE]: '',
      },
      isOn: true,
    },
    {
      condition: 'when its variable is set',
      env: {
        [OFF_VARIABLE]: '1',
      },
      isOn: false,
    },
  ])('should be turned off only by its variable $condition', ({ env, isOn }) => {
    // Act
    const log = createDefectLog({
      env,
      folderName: 'app',
      home: '/home/a',
      offVariable: OFF_VARIABLE,
      platform: 'linux',
    });

    // Assert
    expect(log !== undefined).toBe(isOn);
  });

  it.each<{
    readonly condition: string;
    readonly env: Readonly<Record<string, string>>;
    readonly home: string;
    readonly path: string;
    readonly platform: NodeJS.Platform;
  }>([
    {
      condition: 'when XDG_STATE_HOME is unset on Linux',
      env: {},
      home: '/home/a',
      path: '/home/a/.local/state/app/last-defect.log',
      platform: 'linux',
    },
    {
      condition: 'when XDG_STATE_HOME is unset on macOS',
      env: {},
      home: '/Users/a',
      path: '/Users/a/.local/state/app/last-defect.log',
      platform: 'darwin',
    },
    {
      condition: 'when XDG_STATE_HOME is relative',
      env: {
        [STATE_HOME_VARIABLE]: 'state',
      },
      home: '/home/a',
      path: '/home/a/.local/state/app/last-defect.log',
      platform: 'linux',
    },
    {
      condition: 'when XDG_STATE_HOME is absolute',
      env: {
        [STATE_HOME_VARIABLE]: '/state',
      },
      home: '/home/a',
      path: '/state/app/last-defect.log',
      platform: 'linux',
    },
    {
      condition: 'when no variable names it on Windows',
      env: {},
      home: 'C:\\Users\\a',
      path: 'C:\\Users\\a\\AppData\\Local\\app\\last-defect.log',
      platform: 'win32',
    },
    {
      condition: 'when LOCALAPPDATA is absolute on Windows',
      env: {
        [KNOWN_FOLDER_VARIABLE]: 'D:\\Local',
      },
      home: 'C:\\Users\\a',
      path: 'D:\\Local\\app\\last-defect.log',
      platform: 'win32',
    },
    {
      condition: 'when LOCALAPPDATA is relative on Windows',
      env: {
        [KNOWN_FOLDER_VARIABLE]: 'Local',
      },
      home: 'C:\\Users\\a',
      path: 'C:\\Users\\a\\AppData\\Local\\app\\last-defect.log',
      platform: 'win32',
    },
    {
      condition: 'when XDG_STATE_HOME is absolute on Windows',
      env: {
        [KNOWN_FOLDER_VARIABLE]: 'D:\\Local',
        [STATE_HOME_VARIABLE]: 'D:\\State',
      },
      home: 'C:\\Users\\a',
      path: 'D:\\State\\app\\last-defect.log',
      platform: 'win32',
    },
  ])(
    'should keep its log in the state folder of its system $condition',
    ({ env, home, platform, path }) => {
      // Act
      const log = createDefectLog({
        env,
        folderName: 'app',
        home,
        offVariable: OFF_VARIABLE,
        platform,
      });

      // Assert
      expect(log?.path).toBe(path);
    },
  );
});
