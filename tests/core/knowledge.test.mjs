import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import {
  PanFacts, biFaCatalog, calculatePan, evaluateBiFa, evaluateKeJing, keJingCatalog,
  keJingRuleDefinitions, quickReference,
} from '../../dist/core/index.js';

const fixture = name => readFileSync(new URL('../Fixtures/' + name, import.meta.url));
const [catalog, ...rows] = gunzipSync(fixture('php-final-knowledge.ndjson.gz')).toString('utf8')
  .trim().split(/\r?\n/).map(line => JSON.parse(line));

test('frozen Public rule metadata, catalog order and published source status', () => {
  assert.deepEqual(keJingRuleDefinitions(), catalog.rules);
  assert.deepEqual(quickReference(), catalog.reference);
  const lessons = keJingCatalog();
  assert.deepEqual(lessons.map(({ implemented, ...lesson }) => lesson), catalog.lessons);
  assert.deepEqual(lessons.map(lesson => lesson.number), Array.from({ length: 54 }, (_, i) => i + 11));
  assert.ok(lessons.every(lesson => !lesson.implemented && lesson.original.status === 'missing'));
  assert.ok(lessons.every(lesson => !lesson.daquanCases.length && !lesson.otherCases.length));
  const laws = biFaCatalog();
  assert.deepEqual(laws.map(({ implemented, ...law }) => law), catalog.laws);
  assert.deepEqual(laws.map(law => law.number), Array.from({ length: 100 }, (_, i) => i + 1));
  const canonical = JSON.parse(fixture('bifa_canonical_100_laws.json'));
  assert.deepEqual(laws.map(({ number, name }) => ({ number, name })), canonical.laws);
  assert.ok(laws.every(law => !law.implemented && !law.researched && law.summary === '' && law.original.status === 'missing'));
  assert.ok(laws.every(law => !law.daquanCases.length && !law.generatedCases.length && !law.referenceOnlyCases.length));
});

test('frozen PHP exhibits identical matches, evidence, notices and status for every case', () => {
  assert.equal(rows.length, 4108);
  let calculated = 0;
  const hit = new Set();
  for (const [i, expected] of rows.entries()) {
    const pan = expected.input ? calculatePan(expected.input) : expected.pan;
    calculated += Number(Boolean(expected.input));
    const { matches, notEvaluated, coverageNotices } = evaluateKeJing(pan);
    const label = expected.input ?? 'synthetic case ' + (i + 1);
    assert.deepEqual(matches, expected.matches, label);
    assert.deepEqual(notEvaluated, expected.notEvaluated, label);
    assert.deepEqual(coverageNotices, expected.coverageNotices, label);
    assert.deepEqual(evaluateBiFa(pan), expected.bifa, label);
    if (expected.input) for (const rule of matches) hit.add(rule.code);
  }
  assert.equal(calculated, 1554);
  assert.deepEqual([...hit].sort(), catalog.rules.map(rule => rule.code).sort());
});

test('civil day, lunar dates, solar terms and direction facts agree with frozen PHP', () => {
  for (const { input, facts: expected } of rows.filter(row => row.input)) {
    const facts = new PanFacts(calculatePan(input));
    assert.deepEqual({
      civilDay: facts.civilDaySexagenaryDayIndex(), lunarDay: facts.lunarDayNumber(),
      lunarMonthDays: facts.lunarMonthDayCount(), fourLi: facts.fourLiDay(), fenZhi: facts.fenZhiDay(),
      forward: facts.isNoblemanMovingForward(), backward: facts.isNoblemanMovingBackward(),
      ground: facts.noblemanGroundPosition(),
      front: Array.from({ length: 12 }, (_, i) => facts.noblemanFrontGeneralRankAtGroundPosition(i)),
      rear: Array.from({ length: 12 }, (_, i) => facts.noblemanRearGeneralRankAtGroundPosition(i)),
    }, expected, input);
  }
});

test('partial facts preserve absent results and reject malformed reverse sequences', () => {
  const facts = new PanFacts({ yuezhi: 2, tianjiang: [0, 11] });
  assert.deepEqual(facts.wangXiangElements(), { wang: 0, xiang: 1 });
  assert.equal(facts.stemSeasonalStrength(0), '旺');
  assert.equal(facts.stemSeasonalState(0), null);
  assert.equal(facts.isNoblemanMovingBackward(), false);
  assert.equal(facts.isBranchXunVoid(0), null);
  assert.equal(facts.lunarDayNumber(), null);
  assert.equal(facts.personByRole('querent'), null);
  assert.deepEqual(evaluateKeJing({}), {
    matches: [], notEvaluated: [],
    coverageNotices: ['初传取法规则尚未覆盖。', '中传取法规则尚未覆盖。', '末传取法规则尚未覆盖。'],
  });
});

test('knowledge and match evidence can be edited by callers without changing later requests', () => {
  keJingCatalog()[0].name = '污染';
  biFaCatalog()[0].summary = '污染';
  keJingRuleDefinitions()[0].coverageAreas.push('污染');
  assert.equal(keJingCatalog()[0].name, catalog.lessons[0].name);
  assert.equal(biFaCatalog()[0].summary, catalog.laws[0].summary);
  const { input } = rows.find(row => row.input && row.matches.some(match => match.coverageAreas.length));
  const pan = calculatePan(input);
  const expected = evaluateKeJing(pan);
  const changed = evaluateKeJing(pan);
  changed.matches[0].coverageAreas.push('污染');
  assert.deepEqual(evaluateKeJing(pan), expected);
});

test('all six xun retain their independent void groups', () => {
  for (const [rizhi, voids] of [[0, [10, 11]], [10, [8, 9]], [8, [6, 7]],
    [6, [4, 5]], [4, [2, 3]], [2, [0, 1]]]) {
    const facts = new PanFacts({ rigan: 0, rizhi });
    assert.ok(voids.every(branch => facts.isBranchXunVoid(branch) === true));
    assert.equal(facts.isBranchXunVoid(rizhi), false);
    assert.equal(facts.isBranchXunVoid(12), null);
  }
});
