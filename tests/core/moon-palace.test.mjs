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

const smallManifest = {
  schema_version: 1, start_utc: '2026-01-01T00:00:00Z', end_utc_exclusive: '2026-01-02T00:00:00Z',
  shards: ['2000.json'],
};
const start = Date.parse(smallManifest.start_utc);
const end = Date.parse(smallManifest.end_utc_exclusive);
const sampleShard = () => ({
  start_ms: start, end_ms_exclusive: end, start_palace_index: 0,
  boundaries: [[start + 1, 1], [start + 2, 2]],
});

test('invalid moon manifest metadata and unavailable requested shards are rejected', () => {
  for (const [patch, error] of [
    [{ start_utc: undefined }, /start_utc/],
    [{ start_utc: '2026-02-30T00:00:00Z' }, /start_utc/],
    [{ end_utc_exclusive: undefined }, /end_utc_exclusive/],
    [{ end_utc_exclusive: smallManifest.start_utc }, /时间范围/],
    [{ shards: undefined }, /shards/],
    [{ shards: ['2000.json', '2000.json'] }, /重复/],
    [{ shards: ['malformed.json'] }, /无效/],
  ]) {
    assert.throws(() => createMoonPalaceLookup({ ...smallManifest, ...patch }, {}), error);
  }
  assert.throws(() => createMoonPalaceLookup(smallManifest, {})(start), /缺少分片/);
  assert.throws(() => createMoonPalaceLookup({ ...smallManifest, shards: ['1900.json'] }, { '2000.json': sampleShard() })(start), /缺少分片/);
});

test('invalid moon shard fields, ranges, palaces and boundary order are rejected', () => {
  for (const [patch, error] of [
    [{ start_ms: undefined }, /start_ms/],
    [{ end_ms_exclusive: undefined }, /end_ms_exclusive/],
    [{ start_ms: start + 1 }, /预期范围/],
    [{ end_ms_exclusive: end + 1 }, /预期范围/],
    [{ start_ms: NaN }, /预期范围/],
    [{ start_palace_index: undefined }, /start_palace_index/],
    [{ start_palace_index: 12 }, /start_palace_index/],
    [{ boundaries: undefined }, /boundaries/],
    [{ boundaries: [[start + 1]] }, /交宫边界/],
    [{ boundaries: [[start + 1, 1, 2]] }, /交宫边界/],
    [{ boundaries: [[start - 1, 1]] }, /交宫时间/],
    [{ boundaries: [[end, 1]] }, /交宫时间/],
    [{ boundaries: [[NaN, 1]] }, /交宫时间/],
    [{ boundaries: [[start + 2, 1], [start + 1, 2]] }, /未严格递增/],
    [{ boundaries: [[start + 1, 1], [start + 1, 2]] }, /未严格递增/],
    [{ boundaries: [[start + 1, -1]] }, /交宫宫位/],
    [{ boundaries: [[start + 1, 1.5]] }, /交宫宫位/],
  ]) {
    const at = createMoonPalaceLookup(smallManifest, { '2000.json': { ...sampleShard(), ...patch } });
    assert.throws(() => at(start), error);
  }
});

test('first lookup validates and snapshots the shard for later queries', () => {
  const suppliedManifest = { ...smallManifest, shards: ['2000.json'] };
  const shard = sampleShard();
  const suppliedShards = { '2000.json': shard };
  const at = createMoonPalaceLookup(suppliedManifest, suppliedShards);
  assert.equal(at(start), 0);
  suppliedManifest.shards.length = 0;
  suppliedManifest.start_utc = 'broken';
  shard.start_palace_index = 99;
  shard.boundaries[0][1] = 99;
  suppliedShards['2000.json'] = null;
  assert.equal(at(start), 0);
  assert.equal(at(start + 1), 1);
  assert.equal(at(end - 1), 2);
  assert.throws(() => at(end), RangeError);
});
