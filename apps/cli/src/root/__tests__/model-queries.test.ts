import { runModelQueriesSuite } from '#/features/presets/application/contracts/__tests__/model-queries.suite';

import { createPresetsDependencies } from '../wiring';

runModelQueriesSuite({
  modelQueries: createPresetsDependencies({
    env: {},
    place: {
      entryFolder: '',
      execPath: '',
      isCompiled: false,
    },
  }).modelQueries,
  name: "the model's queries the root builds",
});
