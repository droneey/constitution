import { endWithWorker } from '#/root';

endWithWorker({
  exit: (code) => {
    process.exit(code);
  },
  stdin: process.stdin,
});
