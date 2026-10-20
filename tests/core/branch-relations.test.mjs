import assert from 'node:assert/strict';
import { test } from 'node:test';
import { breakOf, clashOf, haiPair, liuhePair, sanheTriple, shareSanheGroup } from '../../dist/core/index.js';

test('canonical branch relations and every ordered branch combination', () => {
  const breaks = [9, 4, 11, 6, 1, 8, 3, 10, 5, 0, 7, 2];
  const clashes = [6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5];
  const unions = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  const harms = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  const triples = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]];
  for (let a = 0; a < 12; a++) {
    assert.equal(breakOf(a), breaks[a]);
    assert.equal(clashOf(a), clashes[a]);
    for (let b = 0; b < 12; b++) {
      const pair = table => table.find(([first, second]) => first === Math.min(a, b) && second === Math.max(a, b)) ?? null;
      assert.deepEqual(liuhePair(a, b), pair(unions));
      assert.deepEqual(haiPair(a, b), pair(harms));
      assert.equal(shareSanheGroup(a, b), a !== b && triples.some(triple => triple.includes(a) && triple.includes(b)));
      for (let c = 0; c < 12; c++) {
        const expected = triples.find(triple => new Set([a, b, c]).size === 3 && [a, b, c].every(value => triple.includes(value)));
        assert.deepEqual(sanheTriple(a, b, c), expected ?? null);
      }
    }
  }
  assert.equal(clashOf(12), null);
  assert.equal(breakOf(-1), null);
  assert.equal(haiPair(-1, 7), null);
});
