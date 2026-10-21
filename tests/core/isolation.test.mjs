import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import * as core from '../../dist/core/index.js';
import * as correspondences from '../../dist/core/correspondences.js';

const frozen = gunzipSync(readFileSync(new URL('../Fixtures/php-final-pans.ndjson.gz', import.meta.url)))
  .toString('utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));

test('JavaScript mutations cannot alter shared rules or a later chart', () => {
  for (const name of ['branches', 'elements', 'generals', 'methods', 'stems']) {
    assert.throws(() => { core[name][0] = '污染'; }, TypeError, name);
  }
  for (const name of ['stemElements', 'branchElements', 'stemLodgings', 'punishments']) {
    assert.throws(() => { correspondences[name][0] = 99; }, TypeError, name);
  }
  for (const [query, args, expected] of [
    [core.liuhePair, [1, 0], [0, 1]],
    [core.haiPair, [7, 0], [0, 7]],
    [core.sanheTriple, [8, 0, 4], [0, 4, 8]],
  ]) {
    query(...args)[0] = 99;
    assert.deepEqual(query(...args), expected);
  }
  assert.equal(core.shareSanheGroup(0, 4), true);
  correspondences.elementRelation(0, 0)[0] = 99;

  for (const { input, pan: expected } of [
    frozen.find(({ pan }) => pan.guirenPeriod === 'day' && pan.shehaiTrace),
    frozen.find(({ pan }) => pan.guirenPeriod === 'night' && pan.calculationTrace.initial_transmission.method === 'bazhuan'),
  ]) {
    const pan = core.calculatePan(input);
    pan.tianpan[0] = 99;
    pan.sike[0] = 99;
    pan.wuxingShengke0[0] = 99;
    pan.tianjiang[0] = 99;
    pan.calculationTrace.initial_transmission.method = '污染';
    assert.deepEqual(core.calculatePan(input), expected, input);
  }
});

test('changing a chart field does not mutate another field of the same chart', () => {
  const { input, pan: expected } = frozen.find(({ pan }) => {
    const relations = [0, 1, 2, 3].map(i => pan['wuxingShengke' + i][0]);
    return new Set(relations).size < 4;
  });
  const chart = core.calculatePan(input);
  const relations = [0, 1, 2, 3].map(i => chart['wuxingShengke' + i]);
  const repeated = relations.findIndex((relation, i) => relations.slice(i + 1).some(other => other[0] === relation[0]));
  const sibling = relations.findIndex((relation, i) => i > repeated && relation[0] === relations[repeated][0]);
  relations[repeated][0] = 99;
  assert.deepEqual(relations[sibling], expected['wuxingShengke' + sibling]);
  for (const direction of [1, -1]) {
    const { input, pan: frozenPan } = frozen.find(({ pan }) => pan.shunni === direction);
    const pan = core.calculatePan(input);
    pan.tianjiang[0] = 99;
    assert.deepEqual(pan.tianjiangShun, frozenPan.tianjiangShun);
    assert.deepEqual(pan.tianjiangNi, frozenPan.tianjiangNi);
  }

  const shehai = frozen.find(({ pan }) => pan.shehaiTrace && 'candidates' in pan.calculationTrace.initial_transmission.evidence);
  const traced = core.calculatePan(shehai.input);
  traced.shehaiTrace.candidates[0].path[0] = 99;
  traced.shehaiTrace.decision.selected_branch = 99;
  assert.deepEqual(traced.calculationTrace.initial_transmission.evidence, shehai.pan.shehaiTrace);

  for (const method of ['bazhuan', 'biezhe']) {
    const { input, pan } = frozen.find(({ pan }) => pan.calculationTrace.initial_transmission.method === method);
    const { calculationTrace: trace } = core.calculatePan(input);
    trace.middle_transmission.method = '污染';
    assert.deepEqual(trace.final_transmission, pan.calculationTrace.final_transmission);
  }
});

test('adding people preserves independent chart results', () => {
  const { input, pan: expected } = frozen.find(({ input }) => input === '2013-09-04 05:44:55');
  const pan = core.calculatePan(input);
  const querent = { birth_datetime: '1986-08-01T00:00', gender: 'male' };
  const enriched = core.withPeople(pan, querent);
  enriched.tianpan[0] = 99;
  enriched.calculationTrace.initial_transmission.method = '污染';
  assert.deepEqual(pan, expected);
  assert.deepEqual(core.withPeople(pan, querent).tianpan, expected.tianpan);
});
