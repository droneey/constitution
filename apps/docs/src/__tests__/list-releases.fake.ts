import type { ListReleases } from '#/features/releases';
import { createListReleases } from '#/features/releases';
import { createReleaseReaderFake } from '#/features/releases/application/contracts/__tests__/release-reader.fake';
import type { Releases } from '#/features/releases/domain/release/value-objects';

interface ListReleasesFake {
  readonly listReleases: ListReleases;
  readonly signals: AbortSignal[];
}

export const createListReleasesFake = (answer?: Error | Releases): ListReleasesFake => {
  const reader = createReleaseReaderFake(answer);

  return {
    listReleases: createListReleases(reader),
    signals: reader.signals,
  };
};
