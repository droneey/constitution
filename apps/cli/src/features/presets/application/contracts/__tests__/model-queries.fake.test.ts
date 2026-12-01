import { createModelQueriesFake } from './model-queries.fake';
import { runModelQueriesSuite } from './model-queries.suite';

runModelQueriesSuite({
  modelQueries: createModelQueriesFake(),
  name: 'the model queries fake',
});
