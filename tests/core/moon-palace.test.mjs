import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createMoonPalaceLookup } from '../../dist/core/index.js';

const read = name => JSON.parse(readFileSync(new URL('../../resources/astronomy/moon-palace/' + name, import.meta.url), 'utf8'));
const manifest = read('manifest.json');
const shards = Object.fromEntries(manifest.shards.map(name => [name, read(name)]));
const lookup = createMoonPalaceLookup(manifest, shards);

test('520 original Moon Palace samples', () => {
  const { samples } = JSON.parse(readFileSync(new URL('../Fixtures/moon_palace_table_samples.json', import.meta.url), 'utf8'));
  assert.equal(samples.length, 520);
  for (const [timestamp, expected] of samples) assert.equal(lookup(timestamp), expected, String(timestamp));
});

test('all frozen boundaries and century endpoints use half-open intervals', () => {
  for (const shard of Object.values(shards)) {
    assert.equal(lookup(shard.start_ms), shard.start_palace_index);
    let previous = shard.start_palace_index;
    for (const [timestamp, palace] of shard.boundaries) {
      if (timestamp > shard.start_ms) assert.equal(lookup(timestamp - 1), previous);
      assert.equal(lookup(timestamp), palace);
      previous = palace;
    }
    assert.equal(lookup(shard.end_ms_exclusive - 1), previous);
  }
  assert.throws(() => lookup(Date.parse(manifest.start_utc) - 1), RangeError);
  assert.throws(() => lookup(Date.parse(manifest.end_utc_exclusive)), RangeError);
  assert.throws(() => createMoonPalaceLookup({ ...manifest, schema_version: 2 }, shards), /schema_version/);
  assert.equal(lookup(new Date('2026-09-13T06:33:09.000Z')), lookup(new Date('2026-09-13T14:33:09.000+08:00')));
});
