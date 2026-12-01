import { createSyntaxTreesFake } from './syntax-trees.fake';
import { runSyntaxTreesSuite } from './syntax-trees.suite';

runSyntaxTreesSuite({
  name: 'the syntax trees fake',
  buildTrees: createSyntaxTreesFake,
});
