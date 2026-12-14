import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  createReleaseVersion,
  createSignalStoppedAtAsk,
} from '../../../__tests__/releases.fixtures';
import { describeSiteOutput } from '../../../application/contracts/__tests__/site-output.suite';
import { SiteOutputError, SiteOutputFailure } from '../../../application/errors';
import { createFileSystemSiteOutput } from '../site-output.adapter';

const release = createReleaseVersion('0.97.0');
const SCRIPT = 'console.log(1);';

const folders: string[] = [];

afterEach(() => {
  for (const folder of folders.splice(0)) {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
});

const createFolder = (): string => {
  const folder = mkdtempSync(join(tmpdir(), 'site-output-'));

  folders.push(folder);

  return folder;
};

const createManifest = (text: string): string => {
  const file = join(createFolder(), 'package.json');

  writeFileSync(file, text);

  return file;
};

const encode = (text: string): Uint8Array => new TextEncoder().encode(text);

const findStaging = (parent: string): string =>
  join(parent, readdirSync(parent).find((name) => name.startsWith('.releases-')) ?? '');

const findStagedSite = (parent: string): string => join(findStaging(parent), 'site');

const createReleaseFiles = (scriptSource = '/v0.97.0/assets/app.js') => [
  {
    content: encode(`<html><script src="${scriptSource}"></script></html>`),
    path: 'docs/index.html',
  },
  {
    content: encode('<html><script>shell()</script></html>'),
    path: '_shell.html',
  },
  {
    content: encode(SCRIPT),
    path: 'assets/app.js',
  },
];

const createLayout = () => ({
  latest: release,
  servesCurrent: false,
  unpacked: [
    release,
  ],
  versions: [
    release,
  ],
});

describeSiteOutput('the file-system site output', async () => {
  const existingFolder = createFolder();

  return {
    current: createReleaseVersion('0.96.0'),
    existingFolder,
    manifestFile: createManifest('{"name":"book","version":"0.96.0"}'),
    newFolder: join(createFolder(), 'releases'),
    siteOutput: createFileSystemSiteOutput(),
  };
});

describe('createFileSystemSiteOutput', () => {
  it('should publish the site and the host configuration together, each document bound to its scripts', async () => {
    // Arrange
    const output = join(createFolder(), 'releases');
    const staging = await createFileSystemSiteOutput().open(output);
    const signal = new AbortController().signal;

    // Act
    await staging.writeRelease(release, createReleaseFiles(), signal);
    await staging.completeSite(createLayout(), signal);
    await staging.publish();

    // Assert
    expect({
      document: readFileSync(join(output, 'site/v0.97.0/docs/index.html'), 'utf8'),
      notFound: readFileSync(join(output, 'site/404.html'), 'utf8'),
      output: readdirSync(output).toSorted(),
      versions: readFileSync(join(output, 'site/versions.json'), 'utf8'),
    }).toStrictEqual({
      document: `<html><script src="/v0.97.0/assets/app.js" integrity="sha384-${new Bun.CryptoHasher('sha384').update(SCRIPT).digest('base64')}"></script></html>`,
      notFound: '<html><script>shell()</script></html>',
      output: [
        'server.toml',
        'site',
      ],
      versions: '{"latest":"0.97.0","versions":["0.97.0"]}',
    });
  });

  it('should copy the current build under its version', async () => {
    // Arrange
    const build = createFolder();
    const output = join(createFolder(), 'releases');
    const staging = await createFileSystemSiteOutput().open(output);
    const signal = new AbortController().signal;

    writeFileSync(join(build, 'index.html'), 'current');

    // Act
    await staging.copyCurrentBuild(build, release, signal);
    await staging.publish();

    // Assert
    expect(readFileSync(join(output, 'site/v0.97.0/index.html'), 'utf8')).toBe('current');
  });

  it('should leave no output and no staging folder when the site is discarded', async () => {
    // Arrange
    const parent = createFolder();
    const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));

    // Act
    await staging.discard();

    // Assert
    expect(readdirSync(parent)).toStrictEqual([]);
  });

  it.each([
    {
      condition: 'a folder with no file',
      lay: (output: string): void => {
        mkdirSync(output);
      },
    },
    {
      condition: 'a folder that holds a file',
      lay: (output: string): void => {
        mkdirSync(output);
        writeFileSync(join(output, 'site'), 'site');
      },
    },
    {
      condition: 'a link that leads nowhere',
      lay: (output: string): void => {
        symlinkSync('missing', output);
      },
    },
  ])('should refuse an output that exists as $condition', async ({ lay }) => {
    // Arrange
    const output = join(createFolder(), 'releases');

    lay(output);

    // Act
    const failure = await createFileSystemSiteOutput()
      .open(output)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toStrictEqual(
      new SiteOutputError({
        code: SiteOutputFailure.OutputExists,
        path: output,
      }),
    );
  });

  it('should fail with EntryClash when two files of a release take one path', async () => {
    // Arrange
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));
    const file = {
      content: encode('a'),
      path: 'index.html',
    };

    // Act
    const failure = await staging
      .writeRelease(
        release,
        [
          file,
          file,
        ],
        new AbortController().signal,
      )
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('code', SiteOutputFailure.EntryClash);
  });

  it.each([
    {
      condition: 'from outside the site',
      source: '/../../escape.js',
    },
    {
      condition: 'that does not exist',
      source: '/v0.97.0/assets/missing.js',
    },
    {
      condition: 'that is a folder',
      source: '/v0.97.0/assets',
    },
    {
      condition: 'on another host, at a path the site holds',
      source: 'https://example.com/v0.97.0/assets/app.js',
    },
    {
      condition: 'by an address that cannot be read',
      source: 'http://[::1',
    },
    {
      condition: 'that is a link out of the site',
      source: '/v0.97.0/assets/out.js',
    },
  ])(
    'should fail with ScriptOutside when a document loads a script $condition',
    async ({ source }) => {
      // Arrange
      const parent = createFolder();
      const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));
      const signal = new AbortController().signal;

      writeFileSync(join(parent, 'escape.js'), SCRIPT);
      await staging.writeRelease(release, createReleaseFiles(source), signal);
      symlinkSync(join(parent, 'escape.js'), join(findStagedSite(parent), 'v0.97.0/assets/out.js'));

      // Act
      const failure = await staging
        .completeSite(createLayout(), signal)
        .catch((error: unknown) => error);

      // Assert
      expect(failure).toHaveProperty('code', SiteOutputFailure.ScriptOutside);
    },
  );

  it('should bind a document to a script it names from its own folder', async () => {
    // Arrange
    const output = join(createFolder(), 'releases');
    const staging = await createFileSystemSiteOutput().open(output);
    const signal = new AbortController().signal;

    await staging.writeRelease(release, createReleaseFiles('../assets/app.js?v=1'), signal);

    // Act
    await staging.completeSite(createLayout(), signal);
    await staging.publish();

    // Assert
    expect(readFileSync(join(output, 'site/v0.97.0/docs/index.html'), 'utf8')).toBe(
      `<html><script src="../assets/app.js?v=1" integrity="sha384-${new Bun.CryptoHasher('sha384').update(SCRIPT).digest('base64')}"></script></html>`,
    );
  });

  it('should name the document, not the address, when a script lies outside the site', async () => {
    // Arrange
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));
    const signal = new AbortController().signal;

    await staging.writeRelease(
      release,
      createReleaseFiles('/v0.97.0/assets/missing.js?signature=secret'),
      signal,
    );

    // Act
    const failure = await staging
      .completeSite(createLayout(), signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('path', 'v0.97.0/docs/index.html');
  });

  it.each([
    {
      condition: 'a file where a folder must go',
      paths: [
        'a',
        'a/b',
      ],
    },
    {
      condition: 'a folder where a file must go',
      paths: [
        'a/b',
        'a',
      ],
    },
    {
      condition: 'a file below a file',
      paths: [
        'a',
        'a/b/c',
      ],
    },
    {
      condition: 'a path out of the release',
      paths: [
        '../escape',
      ],
    },
  ])('should fail with EntryClash when a release holds $condition', async ({ paths }) => {
    // Arrange
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));

    // Act
    const failure = await staging
      .writeRelease(
        release,
        paths.map((path) => ({
          content: encode('a'),
          path,
        })),
        new AbortController().signal,
      )
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('code', SiteOutputFailure.EntryClash);
  });

  it.each([
    {
      condition: 'a folder',
      path: 'other/new.html',
    },
    {
      condition: 'a file',
      path: 'docs/new.html',
    },
  ])(
    'should pass on $condition the disk refuses for another reason, and leave nothing once discarded',
    async ({ path }) => {
      // Arrange
      const parent = createFolder();
      const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));
      const signal = new AbortController().signal;
      const lock = (mode: number): void => {
        chmodSync(join(findStagedSite(parent), 'v0.97.0/docs'), mode);
        chmodSync(join(findStagedSite(parent), 'v0.97.0'), mode);
      };

      await staging.writeRelease(release, createReleaseFiles(), signal);
      lock(0o500);

      // Act
      const failure = await staging
        .writeRelease(
          release,
          [
            {
              content: encode('a'),
              path,
            },
          ],
          signal,
        )
        .catch((error: unknown) => error);
      lock(0o700);
      await staging.discard();
      await staging.discard();

      // Assert
      expect({
        code: Reflect.get(Object(failure), 'code'),
        left: readdirSync(parent),
      }).toStrictEqual({
        code: 'EACCES',
        left: [],
      });
    },
  );

  it('should fail with DocumentTooLarge when a document is larger than a page can be', async () => {
    // Arrange
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));
    const signal = new AbortController().signal;

    await staging.writeRelease(
      release,
      [
        ...createReleaseFiles(),
        {
          content: new Uint8Array(4_194_305),
          path: 'docs/large.html',
        },
      ],
      signal,
    );

    // Act
    const failure = await staging
      .completeSite(createLayout(), signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('code', SiteOutputFailure.DocumentTooLarge);
  });

  it('should write nothing more once the run stops', async () => {
    // Arrange
    const output = join(createFolder(), 'releases');
    const staging = await createFileSystemSiteOutput().open(output);
    const reason = new RangeError('stopped');

    // Act
    const failure = await staging
      .writeRelease(release, createReleaseFiles(), AbortSignal.abort(reason))
      .catch((error: unknown) => error);

    // Assert
    expect({
      failure,
      published: existsSync(output),
    }).toStrictEqual({
      failure: reason,
      published: false,
    });
  });

  it.each([
    {
      condition: 'names no release version',
      manifest: '{"version":"next"}',
    },
    {
      condition: 'is no JSON',
      manifest: 'version: 0.96.0',
    },
    {
      condition: 'is larger than a manifest can be',
      manifest: `{"version":"0.96.0","padding":"${'x'.repeat(65_536)}"}`,
    },
  ])('should fail with ManifestUnreadable when the manifest $condition', async ({ manifest }) => {
    // Arrange
    const manifestFile = createManifest(manifest);

    // Act
    const failure = await createFileSystemSiteOutput()
      .readCurrentVersion(manifestFile)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('code', SiteOutputFailure.ManifestUnreadable);
  });
});

describe('createFileSystemSiteOutput at its bounds and on a stop', () => {
  it('should stage the site in a folder of its own beside the output', async () => {
    // Arrange
    const parent = createFolder();

    // Act
    await createFileSystemSiteOutput().open(join(parent, 'releases'));

    // Assert
    expect(readdirSync(parent)).toStrictEqual([
      expect.stringMatching(/^\.releases-.{6}$/u),
    ]);
  });

  it('should refuse a manifest that links to a file past its bound', async () => {
    // Arrange
    const folder = createFolder();
    const large = join(folder, 'large.json');
    const manifestFile = join(folder, 'package.json');

    writeFileSync(large, `{"version":"0.96.0","padding":"${'x'.repeat(65_536)}"}`);
    symlinkSync(large, manifestFile);

    // Act
    const failure = await createFileSystemSiteOutput()
      .readCurrentVersion(manifestFile)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('code', SiteOutputFailure.ManifestUnreadable);
  });

  it('should read a manifest as large as its bound', async () => {
    // Arrange
    const prefix = '{"version":"0.96.0","padding":"';
    const manifestFile = createManifest(`${prefix}${'x'.repeat(65_536 - prefix.length - 2)}"}`);

    // Act
    const version = await createFileSystemSiteOutput().readCurrentVersion(manifestFile);

    // Assert
    expect<unknown>(version).toBe('0.96.0');
  });

  it('should secure a document as large as its bound', async () => {
    // Arrange
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));
    const signal = new AbortController().signal;

    await staging.writeRelease(
      release,
      [
        ...createReleaseFiles(),
        {
          content: new Uint8Array(4_194_304),
          path: 'docs/large.html',
        },
      ],
      signal,
    );

    // Act
    const completed = await staging.completeSite(createLayout(), signal).then(() => 'completed');

    // Assert
    expect(completed).toBe('completed');
  });

  it('should keep the cause when the manifest is missing', async () => {
    // Arrange
    const manifestFile = join(createFolder(), 'package.json');

    // Act
    const failure = await createFileSystemSiteOutput()
      .readCurrentVersion(manifestFile)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('cause');
  });

  it('should keep the cause when a file of a release lies where a folder must go', async () => {
    // Arrange
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));

    // Act
    const failure = await staging
      .writeRelease(
        release,
        [
          {
            content: encode('a'),
            path: 'a',
          },
          {
            content: encode('b'),
            path: 'a/b/c',
          },
        ],
        new AbortController().signal,
      )
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('cause.code', 'ENOTDIR');
  });

  it('should keep the cause when two files of a release take one path', async () => {
    // Arrange
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));
    const file = {
      content: encode('a'),
      path: 'index.html',
    };

    // Act
    const failure = await staging
      .writeRelease(
        release,
        [
          file,
          file,
        ],
        new AbortController().signal,
      )
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('cause.code', 'EEXIST');
  });

  it('should keep the cause when a document loads a script that does not exist', async () => {
    // Arrange
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));
    const signal = new AbortController().signal;

    await staging.writeRelease(release, createReleaseFiles('/v0.97.0/assets/missing.js'), signal);

    // Act
    const failure = await staging
      .completeSite(createLayout(), signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toHaveProperty('cause.code', 'ENOENT');
  });

  it('should copy no current build once the run stops', async () => {
    // Arrange
    const parent = createFolder();
    const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));
    const reason = new RangeError('stopped');
    const stopped = AbortSignal.abort(reason);

    await staging.writeRelease(release, createReleaseFiles(), new AbortController().signal);

    // Act
    const failure = await staging
      .copyCurrentBuild(createFolder(), createReleaseVersion('0.98.0'), stopped)
      .catch((error: unknown) => error);

    // Assert
    expect({
      copied: existsSync(join(findStagedSite(parent), 'v0.98.0')),
      failure,
    }).toStrictEqual({
      copied: false,
      failure: reason,
    });
  });

  it('should copy no further entry of the current build once a stop comes during its copy', async () => {
    // Arrange
    const build = createFolder();
    const parent = createFolder();
    const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));
    const reason = new RangeError('stopped');

    writeFileSync(join(build, 'index.html'), 'current');

    // Act
    const failure = await staging
      .copyCurrentBuild(build, release, createSignalStoppedAtAsk(reason, 1))
      .catch((error: unknown) => error);

    // Assert
    expect({
      copied: existsSync(join(findStagedSite(parent), 'v0.97.0/index.html')),
      failure,
    }).toStrictEqual({
      copied: false,
      failure: reason,
    });
  });

  it('should end a copy of the current build that a stop comes at the end of', async () => {
    // Arrange
    const build = createFolder();
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));
    const reason = new RangeError('stopped');

    writeFileSync(join(build, 'index.html'), 'current');

    // Act
    const failure = await staging
      .copyCurrentBuild(build, release, createSignalStoppedAtAsk(reason, 2))
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toBe(reason);
  });

  it('should write no further file of a release once a stop comes during its writing', async () => {
    // Arrange
    const parent = createFolder();
    const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));
    const reason = new RangeError('stopped');

    // Act
    const failure = await staging
      .writeRelease(release, createReleaseFiles(), createSignalStoppedAtAsk(reason, 1))
      .catch((error: unknown) => error);

    // Assert
    expect({
      failure,
      written: existsSync(join(findStagedSite(parent), 'v0.97.0/docs/index.html')),
    }).toStrictEqual({
      failure: reason,
      written: false,
    });
  });

  it('should make no site once the run stops', async () => {
    // Arrange
    const parent = createFolder();
    const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));
    const reason = new RangeError('stopped');

    // Act
    const failure = await staging
      .completeSite(createLayout(), AbortSignal.abort(reason))
      .catch((error: unknown) => error);

    // Assert
    expect({
      failure,
      site: existsSync(findStagedSite(parent)),
    }).toStrictEqual({
      failure: reason,
      site: false,
    });
  });

  it.each([
    {
      ask: 1,
      file: 'site/versions.json',
      step: 'versions file',
    },
    {
      ask: 2,
      file: 'site/404.html',
      step: 'not-found page',
    },
    {
      ask: 6,
      file: 'server.toml',
      step: 'host configuration',
    },
  ])('should write no $step once a stop comes just before it', async ({ ask, file }) => {
    // Arrange
    const parent = createFolder();
    const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));
    const reason = new RangeError('stopped');

    await staging.writeRelease(release, createReleaseFiles(), new AbortController().signal);

    // Act
    const failure = await staging
      .completeSite(createLayout(), createSignalStoppedAtAsk(reason, ask))
      .catch((error: unknown) => error);

    // Assert
    expect({
      failure,
      written: existsSync(join(findStaging(parent), file)),
    }).toStrictEqual({
      failure: reason,
      written: false,
    });
  });

  it('should secure no further document once a stop comes during the completion', async () => {
    // Arrange
    const parent = createFolder();
    const staging = await createFileSystemSiteOutput().open(join(parent, 'releases'));
    const reason = new RangeError('stopped');

    await staging.writeRelease(release, createReleaseFiles(), new AbortController().signal);

    // Act
    const failure = await staging
      .completeSite(createLayout(), createSignalStoppedAtAsk(reason, 4))
      .catch((error: unknown) => error);

    // Assert
    expect({
      document: readFileSync(join(findStagedSite(parent), 'v0.97.0/docs/index.html'), 'utf8'),
      failure,
    }).toStrictEqual({
      document: '<html><script src="/v0.97.0/assets/app.js"></script></html>',
      failure: reason,
    });
  });

  it('should write the host configuration the documents ask for', async () => {
    // Arrange
    const output = join(createFolder(), 'releases');
    const staging = await createFileSystemSiteOutput().open(output);
    const signal = new AbortController().signal;

    await staging.writeRelease(release, createReleaseFiles(), signal);
    await staging.completeSite(createLayout(), signal);
    await staging.publish();

    // Act
    const config = readFileSync(join(output, 'server.toml'), 'utf8');

    // Assert
    expect(config).toBe(
      readFileSync(join(import.meta.dir, 'site-output.server.golden.txt'), 'utf8'),
    );
  });
});

describe('createFileSystemSiteOutput on a script at its bound', () => {
  const completeWithScript = async (bytes: number) => {
    const staging = await createFileSystemSiteOutput().open(join(createFolder(), 'releases'));
    const signal = new AbortController().signal;

    await staging.writeRelease(
      release,
      [
        ...createReleaseFiles().filter((file) => file.path !== 'assets/app.js'),
        {
          content: new Uint8Array(bytes),
          path: 'assets/app.js',
        },
      ],
      signal,
    );

    return staging.completeSite(createLayout(), signal).then(
      () => 'completed',
      (error: unknown) => error,
    );
  };

  it('should bind a document to a script as large as its bound', async () => {
    // Act
    const completed = await completeWithScript(4_194_304);

    // Assert
    expect(completed).toBe('completed');
  });

  it('should fail with DocumentTooLarge when a script is past its bound', async () => {
    // Act
    const failure = await completeWithScript(4_194_305);

    // Assert
    expect(failure).toHaveProperty('code', SiteOutputFailure.DocumentTooLarge);
  });
});
