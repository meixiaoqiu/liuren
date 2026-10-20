type Manifest = { schema_version: number; start_utc: string; end_utc_exclusive: string; shards: readonly string[] };
export type MoonPalaceShard = {
  start_ms: number;
  end_ms_exclusive: number;
  start_palace_index: number;
  boundaries: readonly (readonly number[])[];
};

/** Lookup over the frozen manifest and shards. Callers supply data from their own host. */
export function createMoonPalaceLookup(manifest: Manifest, shards: Readonly<Record<string, MoonPalaceShard>>) {
  if (manifest.schema_version !== 1) throw new RangeError('月宿交宫表仅支持 schema_version 1。');
  const start = Date.parse(manifest.start_utc);
  const end = Date.parse(manifest.end_utc_exclusive);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end || !Array.isArray(manifest.shards)) {
    throw new RangeError('月宿交宫表范围无效。');
  }
  return (time: Date | number) => {
    const timestamp = typeof time === 'number' ? time : time.getTime();
    if (!Number.isSafeInteger(timestamp) || timestamp < start || timestamp >= end) {
      throw new RangeError(`月宿交宫表仅支持 [${manifest.start_utc}, ${manifest.end_utc_exclusive})。`);
    }
    const century = Math.floor(new Date(timestamp).getUTCFullYear() / 100) * 100;
    const name = century + '.json';
    const shard = shards[name];
    if (!manifest.shards.includes(name) || !shard) throw new RangeError(`月宿交宫表缺少分片：${name}。`);
    let palace = shard.start_palace_index;
    let low = 0;
    let high = shard.boundaries.length - 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const [boundary, nextPalace] = shard.boundaries[middle];
      if (boundary <= timestamp) {
        palace = nextPalace;
        low = middle + 1;
      } else {
        high = middle - 1;
      }
    }
    return palace;
  };
}
