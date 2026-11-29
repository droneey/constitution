import { FORMAT_CASES } from './format-text.cases.fixtures';
import { runFormatTextSuite } from './format-text.suite';
import { createYamlTextFake } from './yaml-text.fake';

runFormatTextSuite({
  ...FORMAT_CASES.yaml,
  formatText: createYamlTextFake(),
  name: 'the YAML text fake',
});
