import type { ServedJson, Transport } from '#/libs/served-json';
import {
  listProblemPaths,
  readServedJson,
  ServedJsonStatus,
  WHOLE_FILE_PATH,
} from '#/libs/served-json';

import type { ReleaseReaderPort } from '../../application/contracts';
import { ReleasesError, ReleasesFailure } from '../../application/errors';
import type { Releases } from '../../domain/release/value-objects';
import { releasesDto } from './dtos';

interface StaticHostReleasesInput {
  readonly address: string;
  readonly timeoutMs: number;
  readonly transport: Transport;
}

const createReleasesError = (
  address: string,
  served: Exclude<
    ServedJson,
    {
      status: ServedJsonStatus.Read;
    }
  >,
): ReleasesError => {
  switch (served.status) {
    case ServedJsonStatus.Unreachable:
      return new ReleasesError(
        {
          code: ReleasesFailure.Unreachable,
          details: {
            address,
          },
        },
        {
          cause: served.cause,
        },
      );
    case ServedJsonStatus.NoFile:
      return new ReleasesError({
        code: ReleasesFailure.NoFile,
        details: {
          address,
          status: served.httpStatus,
        },
      });
    case ServedJsonStatus.NotJson:
      return new ReleasesError(
        {
          code: ReleasesFailure.Malformed,
          details: {
            address,
            problems: [
              WHOLE_FILE_PATH,
            ],
          },
        },
        {
          cause: served.cause,
        },
      );
  }
};

export const createStaticHostReleases = ({
  address,
  timeoutMs,
  transport,
}: StaticHostReleasesInput): ReleaseReaderPort => ({
  /**
   * @throws {ReleasesError} when the host serves no list of releases in time, or none it can read
   */
  list: async (signal): Promise<Releases> => {
    const served = await readServedJson({
      address,
      signal,
      timeoutMs,
      transport,
    });

    if (served.status !== ServedJsonStatus.Read) {
      throw createReleasesError(address, served);
    }

    const parsed = releasesDto.safeParse(served.value);

    if (!parsed.success) {
      throw new ReleasesError(
        {
          code: ReleasesFailure.Malformed,
          details: {
            address,
            problems: listProblemPaths(parsed.error.issues),
          },
        },
        {
          cause: parsed.error,
        },
      );
    }

    return parsed.data;
  },
});
