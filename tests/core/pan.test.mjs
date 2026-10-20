import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inspect, isDeepStrictEqual } from 'node:util';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import {
  calculatePan, calculateFate, createPanRecord, isBranchXunVoid, seasonalPeriod, sexagenaryDayIndex,
  shensha, stablePanHash, withPeople,
} from '../../dist/core/index.js';

const fixture = name => readFileSync(new URL('../Fixtures/' + name, import.meta.url));
const regression = JSON.parse(fixture('pan_regression_720.json'));

test('all 720 frozen normalized core cases and the five-without/four-absolute counts', () => {
  const ids = new Set();
  let wulu = 0, juesi = 0, union = 0;
  for (const [id, { input, expected }] of Object.entries(regression.cases)) {
    const pan = calculatePan(input);
    const actualId = 'pointer-' + String(pan.tianpan[0]).padStart(2, '0')
      + '_day-' + String(sexagenaryDayIndex(pan)).padStart(2, '0');
    assert.equal(actualId, id);
    ids.add(actualId);
    const record = createPanRecord(pan, input);
    for (const key of regression.excluded_fields) delete record[key];
    assert.deepEqual(record, expected, input);
    const relations = [0, 1, 2, 3].map(i => pan['wuxingShengke' + i][0]);
    const allUpper = relations.every(code => code === 1);
    const allLower = relations.every(code => code === -1);
    wulu += Number(allUpper);
    juesi += Number(allLower);
    union += Number(allUpper || allLower);
  }
  assert.equal(ids.size, 720);
  assert.deepEqual([wulu, juesi, union], [5, 7, 12]);
});

test('php-final full-field differential, including calendar boundaries and adjudication evidence', async () => {
  const lines = gunzipSync(fixture('php-final-pans.ndjson.gz')).toString('utf8').trim().split(/\r?\n/);
  assert.equal(lines.length, 1554);
  const failures = [];
  const coverage = new Set();
  for (const line of lines) {
    const expected = JSON.parse(line);
    const { input } = expected;
    const pan = calculatePan(input);
    const actual = {
      input, pan, hash: await stablePanHash(createPanRecord(pan, input)),
      season: seasonalPeriod(pan.calculationTime),
      void: Array.from({ length: 12 }, (_, branch) => branch).filter(branch => isBranchXunVoid(pan, branch)),
      shensha: shensha(pan.yuezhi, pan.nianzhi),
    };
    coverage.add(pan.calculationTrace.initial_transmission.method);
    for (const key of new Set([...Object.keys(expected.pan), ...Object.keys(pan)])) {
      if (!isDeepStrictEqual(pan[key], expected.pan[key])) {
        failures.push({ input, field: key, php: expected.pan[key], ts: pan[key] });
      }
    }
    for (const key of ['hash', 'season', 'void', 'shensha']) {
      if (!isDeepStrictEqual(actual[key], expected[key])) {
        failures.push({ input, field: key, php: expected[key], ts: actual[key] });
      }
    }
  }
  assert.equal(failures.length, 0, inspect(failures.slice(0, 16), { depth: 6, maxArrayLength: 20 }));
  for (const method of ['shehai', 'shehai_jianji', 'shehai_chawei', 'shehai_zhuixia', 'haoshi', 'tanshe',
    'hushi', 'dongshe_yanmu', 'fanyin_wuqin', 'fuyin_overcome', 'biezhe', 'bazhuan']) assert(coverage.has(method), method);
});

test('existing record hashes, pillar encoding and method IDs', async () => {
  for (const example of JSON.parse(fixture('pan_creation_hashes.json'))) {
    const pan = calculatePan(example.input);
    const record = createPanRecord(pan, example.input);
    assert.equal(pan.jiuzongmen, example.jiuzongmen, example.input);
    assert.equal(record.sizhu, example.sizhu, example.input);
    assert.equal(await stablePanHash(record), example.record_hash, example.input);
    assert.equal(await stablePanHash(Object.fromEntries(Object.entries(record).reverse())), example.record_hash);
  }
});

test('independent nobleman table covers ten stems and all grounds', () => {
  const noblemen = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [5, 3], [5, 3]];
  const hours = ['00:00', '01:00', '03:00', '05:00', '07:00', '09:00', '11:00', '13:00', '15:00', '17:59', '19:00', '21:00'];
  const north = [0, 1, 2, 3, 4, 11];
  const seen = new Set();
  const periods = new Set();
  for (const [stem, choices] of noblemen.entries()) {
    for (const [branch, time] of hours.entries()) {
      const input = '2000-01-' + String(7 + stem).padStart(2, '0') + ' ' + time;
      const pan = calculatePan(input);
      const daytime = branch >= 5 && branch <= 8;
      const heaven = [];
      for (let step = 0; step < 12; step++) heaven[(branch + step) % 12] = (1 + step) % 12;
      const ground = heaven.indexOf(choices[daytime ? 0 : 1]);
      const order = north.includes(ground) ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
      const generals = [];
      order.forEach((general, step) => { generals[(ground + step) % 12] = general; });
      assert.equal(pan.rigan, stem, input);
      assert.equal(pan.guirenPeriod, daytime ? 'day' : 'night', input);
      assert.deepEqual(pan.tianpan, heaven, input);
      assert.deepEqual(pan.tianjiang, generals, input);
      for (const index of [0, 1, 2]) {
        assert.equal(pan['sanchuan' + index + 'tianjiang'], generals[heaven.indexOf(pan['sanchuan' + index])], input);
      }
      seen.add(ground);
      periods.add(stem + pan.guirenPeriod);
    }
  }
  assert.equal(seen.size, 12);
  assert.equal(periods.size, 20);
});

test('independent exact-second Beijing sunrise and sunset', () => {
  for (const [time, period, nobleman] of [
    ['05:44:54', 'night', 3], ['05:44:55', 'day', 5], ['05:44:56', 'day', 5],
    ['18:41:56', 'day', 5], ['18:41:57', 'night', 3], ['18:41:58', 'night', 3],
  ]) {
    const pan = calculatePan('2013-09-04 ' + time);
    assert.equal(pan.rigan, 9);
    assert.equal(pan.sunrise, '2013-09-04 05:44:55');
    assert.equal(pan.sunset, '2013-09-04 18:41:57');
    assert.equal(pan.guirenPeriod, period);
    assert.equal(pan.tianpan[pan.tianjiang.indexOf(0)], nobleman);
  }
});

test('input validation and people context', () => {
  for (const input of ['', 'today', '2025-02-29T00:00', '2024-02-29T24:00', '1582-10-10 12:00', '2024-01-01T00:00+28:00']) {
    assert.throws(() => calculatePan(input), undefined, input);
  }
  assert.deepEqual(calculateFate(0, 0, 'male'), { nianming: 0, xingnian: 2, xingnian_gan: 2 });
  assert.deepEqual(calculateFate(0, 0, 'female'), { nianming: 0, xingnian: 8, xingnian_gan: 8 });
  assert.throws(() => calculateFate(60, 0, 'male'), RangeError);
  const pan = calculatePan('2024-08-11T14:00');
  const querent = { birth_datetime: '1986-08-01T00:00', gender: 'male' };
  const spouse = { role: 'spouse', birth_datetime: '1987-08-01T00:00', gender: 'female' };
  const withContext = withPeople(pan, querent, [spouse]);
  assert.equal(withContext.context.people[0].role, 'querent');
  assert.deepEqual(withContext.context.people[1], { ...spouse, nianming: 3, xingnian: 7, xingnian_gan: 1 });
  assert.throws(() => withPeople(pan, querent, [spouse, spouse]), RangeError);
  assert.throws(() => withPeople(pan, querent, [{ ...spouse, gender: 'male' }]), RangeError);
  assert.throws(() => withPeople(pan, { ...querent, birth_datetime: '2025-01-01T00:00' }), RangeError);
});
