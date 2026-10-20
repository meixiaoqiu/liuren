import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculatePan, calculateFate } from '../../dist/core/index.js';

test('frozen fate examples and Ganzhi year rollover', () => {
  for (const [birth, current, gender, nianming, xingnian, xingnian_gan] of [
    ['1952-06-01 00:00:00', '2000-03-15 13:00:00', 'male', 4, 2, 0],
    ['1967-06-01 00:00:00', '2000-03-15 13:00:00', 'female', 7, 11, 5],
    ['1986-08-01 00:00:00', '2026-06-01 12:00:00', 'male', 2, 6, 2],
    ['2000-02-01 12:00:00', '2026-06-01 12:00:00', 'male', 3, 5, 9],
    ['2000-06-01 12:00:00', '2026-01-15 12:00:00', 'female', 4, 7, 3],
  ]) {
    const actual = calculateFate(calculatePan(birth).nian_index, calculatePan(current).nian_index, gender);
    assert.deepEqual(actual, { nianming, xingnian, xingnian_gan });
  }
  for (const [year, gender, xingnian, xingnian_gan] of [[41, 'male', 3, 7], [41, 'female', 7, 3],
    [42, 'male', 4, 8], [42, 'female', 6, 2]]) {
    assert.deepEqual(calculateFate(16, year, gender), { nianming: 4, xingnian, xingnian_gan });
  }
});
