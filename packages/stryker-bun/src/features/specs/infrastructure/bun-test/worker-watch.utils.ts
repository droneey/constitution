interface WorkerWatchHost {
  readonly exit: (code: number) => void;
  readonly stdin: NodeJS.ReadableStream;
}

// Why: a run cut short by its worker's end never reads as one that passed.
const ORPHANED_EXIT_CODE = 1;

// Why: the worker holds the other end of the run's standard input, and the system closes it as the
// worker dies, however it dies, so the run ends with it instead of living on in Stryker's sandbox
// beside the worker built in its place.
const endWithWorker = (host: WorkerWatchHost): void => {
  host.stdin.on('end', () => {
    host.exit(ORPHANED_EXIT_CODE);
  });
  host.stdin.resume();
};

export { endWithWorker };
