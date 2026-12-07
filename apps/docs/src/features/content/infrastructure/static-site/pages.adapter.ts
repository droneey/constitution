import type { z } from 'zod';

import { memoizeUntilSucceeded } from '#/libs/once-succeeded';
import type { ServedJson, Transport } from '#/libs/served-json';
import {
  listProblemPaths,
  readServedJson,
  ServedJsonStatus,
  WHOLE_FILE_PATH,
} from '#/libs/served-json';

import type { Navigation, PageReaderPort } from '../../application/contracts';
import { ExportError, ExportFailure } from '../../application/errors';
import type { Page } from '../../domain/page/entities';
import type { PageAddress } from '../../domain/page/value-objects';
import { navigationDto, pagesDto } from './dtos';

interface StaticSitePagesInput {
  readonly navigationAddress: string;
  readonly pagesAddress: string;
  readonly timeoutMs: number;
  readonly transport: Transport;
}

const createExportError = (
  address: string,
  served: Exclude<
    ServedJson,
    {
      status: ServedJsonStatus.Read;
    }
  >,
): ExportError => {
  switch (served.status) {
    case ServedJsonStatus.Unreachable:
      return new ExportError(
        {
          code: ExportFailure.Unreachable,
          details: {
            address,
          },
        },
        {
          cause: served.cause,
        },
      );
    case ServedJsonStatus.NoFile:
      return new ExportError({
        code: ExportFailure.NoFile,
        details: {
          address,
          status: served.httpStatus,
        },
      });
    case ServedJsonStatus.NotJson:
      return new ExportError(
        {
          code: ExportFailure.Malformed,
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

export const createStaticSitePages = ({
  navigationAddress,
  pagesAddress,
  timeoutMs,
  transport,
}: StaticSitePagesInput): PageReaderPort => {
  /**
   * @throws {ExportError} when the site serves no file in time, or one that holds no JSON or no
   * value the DTO takes
   */
  const readFile = async <TValue>(
    address: string,
    dto: z.ZodType<TValue>,
    signal: AbortSignal,
  ): Promise<TValue> => {
    const served = await readServedJson({
      address,
      signal,
      timeoutMs,
      transport,
    });

    if (served.status !== ServedJsonStatus.Read) {
      throw createExportError(address, served);
    }

    const parsed = dto.safeParse(served.value);

    if (!parsed.success) {
      throw new ExportError(
        {
          code: ExportFailure.Malformed,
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
  };

  // Why: the list is read once for the tab, and a failed read is forgotten, so the next page the
  // reader opens reads it again; one caller's abort never ends the read another awaits.
  const readPagesByAddress = memoizeUntilSucceeded(
    async (): Promise<ReadonlyMap<PageAddress, Page>> =>
      new Map(
        (await readFile(pagesAddress, pagesDto, new AbortController().signal)).map((page) => [
          page.address,
          page,
        ]),
      ),
  );

  return {
    /**
     * @throws {ExportError} when the site serves no list of its pages in time, or none it can read
     */
    find: async (address, signal): Promise<Page | undefined> => {
      const pages = await readPagesByAddress();

      signal.throwIfAborted();

      return pages.get(address);
    },
    /** @throws {ExportError} when the site serves no navigation in time, or none it can read */
    readNavigation: (signal): Promise<Navigation> =>
      readFile(navigationAddress, navigationDto, signal),
  };
};
