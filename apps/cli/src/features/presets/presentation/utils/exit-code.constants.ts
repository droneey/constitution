/** How a run of the program ends: done, failed or refused, typed wrong or no project, or a defect. */
enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 2,
  Defect = 70,
}

export { ExitCode };
