export type { Clock } from './application/contracts';
export {
  /** @public a port contract's code; only a spec builds it here */ ManifestReadStatus,
} from './application/contracts';
export { findProject, findProjectHolding } from './application/use-cases/queries/find-project';
export { openProject } from './application/use-cases/queries/open-project';
export { readCore } from './application/use-cases/queries/read-core';
export type { ProjectPorts } from './application/use-cases/queries/read-declaration';
export { readDeclaration } from './application/use-cases/queries/read-declaration';
export { readRelease } from './application/use-cases/queries/read-release';
export type { OpenedProject } from './domain/project-opening/entities';
export { OpeningStatus } from './domain/project-opening/entities';
export type { ProjectError } from './domain/shared/errors';
export {
  isProjectError,
  /** @public an expected failure; only a spec builds it here */ ReleaseError,
  ReleaseFailure,
  /** @public an expected failure; only a spec builds it here */ UnreadableFileError,
  UnreadableFileFailure,
} from './domain/shared/errors';
