import type { Releases } from '../../../domain/release/value-objects';
import type { ReleaseReaderPort } from '../release-reader.port';

interface ReleaseReaderFake extends ReleaseReaderPort {
  readonly signals: AbortSignal[];
}

export const createReleaseReaderFake = (answer?: Error | Releases): ReleaseReaderFake => {
  const signals: AbortSignal[] = [];

  return {
    list: (signal): Promise<Releases> =>
      new Promise((resolve, reject) => {
        signals.push(signal);
        signal.addEventListener('abort', () => reject(signal.reason));

        if (answer instanceof Error) {
          reject(answer);
        } else if (answer !== undefined) {
          resolve(answer);
        }
      }),
    signals,
  };
};
