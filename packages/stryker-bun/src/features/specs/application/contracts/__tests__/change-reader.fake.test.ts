import { createChangeReaderFake } from './change-reader.fake.ts';
import { runChangeReaderSuite, scenarioChanges } from './change-reader.suite.ts';

runChangeReaderSuite({
  createReader: () => createChangeReaderFake(scenarioChanges),
  implementationName: 'the fake',
});
