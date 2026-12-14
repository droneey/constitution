enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 2,
  Defect = 70,
  Interrupted = 130,
  Terminated = 143,
}

enum StopSignal {
  Interrupt = 'SIGINT',
  Terminate = 'SIGTERM',
}

const EXIT_CODE_BY_STOP_SIGNAL = {
  [StopSignal.Interrupt]: ExitCode.Interrupted,
  [StopSignal.Terminate]: ExitCode.Terminated,
} as const satisfies Record<StopSignal, ExitCode>;

export { EXIT_CODE_BY_STOP_SIGNAL, ExitCode, StopSignal };
