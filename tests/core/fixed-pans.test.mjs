import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isDeepStrictEqual } from 'node:util';
import { gunzipSync } from 'node:zlib';
import { calculatePan, evaluateKeJing, sexagenaryDayIndex } from '../../dist/core/index.js';

test('all 12 × 60 × 2 fixed charts match frozen PHP charts and rule evidence', t => {
  const fixture = new URL('../Fixtures/php-final-fixed-pans.ndjson.gz', import.meta.url);
  const rows = gunzipSync(readFileSync(fixture)).toString('utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));
  const expectedKeys = new Set();
  const counts = Array.from({ length: 12 }, () => ({ day: 0, night: 0 }));
  const key = (pointer, day, period) =>
    String(pointer).padStart(2, '0') + '-' + String(day).padStart(2, '0') + '-' + period;
  for (let pointer = 0; pointer < 12; pointer++) {
    for (let day = 0; day < 60; day++) {
      for (const period of ['day', 'night']) expectedKeys.add(key(pointer, day, period));
    }
  }

  const chartDifferences = [];
  const ruleDifferences = [];
  assert.equal(rows.length, 1440);
  for (const { id, input, pan, matches } of rows) {
    assert.ok(expectedKeys.delete(id), 'Unexpected or duplicate combination ' + id);
    assert.equal(key(pan.tianpan[0], sexagenaryDayIndex(pan), pan.guirenPeriod), id);
    counts[pan.tianpan[0]][pan.guirenPeriod]++;
    const actual = calculatePan(input);
    for (const field of new Set([...Object.keys(pan), ...Object.keys(actual)])) {
      if (!isDeepStrictEqual(actual[field], pan[field])) {
        chartDifferences.push({ id, input, field, php: pan[field], ts: actual[field] });
      }
    }
    const actualMatches = evaluateKeJing(actual).matches;
    if (!isDeepStrictEqual(actualMatches, matches)) {
      ruleDifferences.push({ id, input, php: matches, ts: actualMatches });
    }
  }
  assert.deepEqual([...expectedKeys], []);
  assert.deepEqual(counts, Array.from({ length: 12 }, () => ({ day: 60, night: 60 })));
  t.diagnostic('Coverage by pointer (day/night): ' + counts.map(({ day, night }, pointer) => pointer + '=' + day + '/' + night).join(', '));
  t.diagnostic('Chart field differences: ' + chartDifferences.length + ', rule result differences: ' + ruleDifferences.length);
  assert.equal(chartDifferences.length, 0, JSON.stringify(chartDifferences.slice(0, 5)));
  assert.equal(ruleDifferences.length, 0, JSON.stringify(ruleDifferences.slice(0, 5)));
});
