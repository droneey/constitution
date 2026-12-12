import fc from 'fast-check';

// Why: fast-check seeds each run from the clock by default,
// so a failure in CI vanishes on a rerun and a mutant survives or dies by the draw;
// a failure's report still names the seed and path that replay it.
fc.configureGlobal({
  seed: 20_261_126,
});
