export interface FaultReporterPort {
  readonly report: (fault: unknown) => void;
}
