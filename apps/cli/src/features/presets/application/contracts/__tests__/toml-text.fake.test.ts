import { FORMAT_CASES } from './format-text.cases.fixtures';
import { runFormatTextSuite } from './format-text.suite';
import { createTomlTextFake } from './toml-text.fake';

runFormatTextSuite({
  ...FORMAT_CASES.toml,
  formatText: createTomlTextFake(),
  name: 'the TOML text fake',
});
