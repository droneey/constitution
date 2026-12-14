import type { ReleaseLayout } from '../../../domain/release/types';
import type { ReleaseVersion } from '../../../domain/release/value-objects';
import { SiteOutputError, SiteOutputFailure } from '../../errors';
import type { SiteFile } from '../site-archive.port';
import type { SiteOutputPort } from '../site-output.port';

interface SiteOutputRecord {
  readonly completed: ReleaseLayout[];
  readonly copied: string[];
  readonly events: string[];
  readonly releases: Map<string, readonly SiteFile[]>;
}

interface SiteOutputFake extends SiteOutputPort {
  readonly record: SiteOutputRecord;
}

interface SiteOutputSettings {
  readonly current: ReleaseVersion;
  readonly existingFolders?: readonly string[];
  readonly failure?: Error;
}

export const createSiteOutputFake = ({
  current,
  existingFolders = [],
  failure,
}: SiteOutputSettings): SiteOutputFake => {
  const record: SiteOutputRecord = {
    completed: [],
    copied: [],
    events: [],
    releases: new Map(),
  };

  return {
    open: async (outputFolder) => {
      if (existingFolders.includes(outputFolder)) {
        throw new SiteOutputError({
          code: SiteOutputFailure.OutputExists,
          path: outputFolder,
        });
      }

      record.events.push(`open ${outputFolder}`);

      return {
        completeSite: async (layout, signal) => {
          signal.throwIfAborted();

          if (failure !== undefined) {
            throw failure;
          }

          record.completed.push(layout);
        },
        copyCurrentBuild: async (buildFolder, version, signal) => {
          signal.throwIfAborted();
          record.copied.push(`${buildFolder} as ${version}`);
        },
        discard: async () => {
          record.events.push('discard');
        },
        publish: async () => {
          record.events.push('publish');
        },
        writeRelease: async (version, files, signal) => {
          signal.throwIfAborted();
          record.releases.set(version, files);
        },
      };
    },
    readCurrentVersion: async () => current,
    record,
  };
};
