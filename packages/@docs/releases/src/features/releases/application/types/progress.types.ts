import type { ReleaseVersion } from '../../domain/release/value-objects';

enum ProgressKind {
  Latest = 'latest',
  NoLatest = 'no-latest',
  ServingCurrent = 'serving-current',
  Unpacking = 'unpacking',
}

interface Progress {
  readonly kind: ProgressKind;
  readonly version: ReleaseVersion;
}

export type { Progress };
export { ProgressKind };
