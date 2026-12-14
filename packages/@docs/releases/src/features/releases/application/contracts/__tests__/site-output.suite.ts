import { describe, expect, it } from 'bun:test';

import type { ReleaseVersion } from '../../../domain/release/value-objects';
import { SiteOutputError, SiteOutputFailure } from '../../errors';
import type { SiteOutputPort } from '../site-output.port';

interface SiteOutputCase {
  readonly current: ReleaseVersion;
  readonly existingFolder: string;
  readonly manifestFile: string;
  readonly newFolder: string;
  readonly siteOutput: SiteOutputPort;
}

export const describeSiteOutput = (
  name: string,
  createCase: () => Promise<SiteOutputCase>,
): void => {
  describe(`${name} as a site output`, () => {
    it('should read the version of the current build', async () => {
      // Arrange
      const { current, manifestFile, siteOutput } = await createCase();

      // Act
      const version = await siteOutput.readCurrentVersion(manifestFile);

      // Assert
      expect(version).toBe(current);
    });

    it('should refuse an output folder that exists', async () => {
      // Arrange
      const { existingFolder, siteOutput } = await createCase();

      // Act
      const failure = await siteOutput.open(existingFolder).catch((error: unknown) => error);

      // Assert
      expect(failure).toStrictEqual(
        new SiteOutputError({
          code: SiteOutputFailure.OutputExists,
          path: existingFolder,
        }),
      );
    });

    it('should stage nothing more once the run stops', async () => {
      // Arrange
      const { current, newFolder, siteOutput } = await createCase();
      const staging = await siteOutput.open(newFolder);
      const reason = new RangeError('stopped');
      const stopped = AbortSignal.abort(reason);

      // Act
      const failures = await Promise.all(
        [
          staging.writeRelease(
            current,
            [
              {
                content: new Uint8Array(),
                path: 'index.html',
              },
            ],
            stopped,
          ),
          staging.copyCurrentBuild(newFolder, current, stopped),
          staging.completeSite(
            {
              latest: current,
              servesCurrent: true,
              unpacked: [],
              versions: [
                current,
              ],
            },
            stopped,
          ),
        ].map((staged) => staged.catch((error: unknown) => error)),
      );
      await staging.discard();

      // Assert
      expect(failures).toStrictEqual([
        reason,
        reason,
        reason,
      ]);
    });
  });
};
