type Manifest = { schema_version: number; start_utc: string; end_utc_exclusive: string; shards: readonly string[] };
export type MoonPalaceShard = {
  start_ms: number;
  end_ms_exclusive: number;
  start_palace_index: number;
  boundaries: readonly (readonly number[])[];
};

function utcMilliseconds(value: string, field: string): number {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) {
    throw new RangeError(`月宿交宫表 manifest 的 ${field} 必须是 ISO UTC 时间。`);
  }
  const timestamp = Date.parse(value);
  const canonical = value.includes('.') ? value : value.replace('Z', '.000Z');
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== canonical) {
    throw new RangeError(`月宿交宫表 manifest 的 ${field} 时间无效。`);
  }
  return timestamp;
}

function yearStart(year: number): number {
  return new Date(0).setUTCFullYear(year, 0, 1);
}

function validPalace(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value < 12;
}

function validateShard(shard: MoonPalaceShard, name: string, start: number, end: number) {
  if (typeof shard !== 'object' || shard === null || Array.isArray(shard)) {
    throw new RangeError(`月宿交宫表分片 ${name} 无效。`);
  }
  const { start_ms, end_ms_exclusive, start_palace_index, boundaries } = shard;
  if (start_ms !== start || end_ms_exclusive !== end) {
    throw new RangeError(`月宿交宫表分片 ${name} 的 start_ms 或 end_ms_exclusive 与预期范围不一致。`);
  }
  if (!validPalace(start_palace_index)) {
    throw new RangeError(`月宿交宫表分片 ${name} 的 start_palace_index 无效。`);
  }
  if (!Array.isArray(boundaries)) {
    throw new RangeError(`月宿交宫表分片 ${name} 的 boundaries 必须是数组。`);
  }

  const snapshot: [number, number][] = [];
  let previous = start - 1;
  for (const boundary of boundaries) {
    if (!Array.isArray(boundary) || boundary.length !== 2) {
      throw new RangeError(`月宿交宫表分片 ${name} 的交宫边界必须是 [时间, 宫位]。`);
    }
    const [timestamp, palace] = boundary;
    if (!Number.isSafeInteger(timestamp) || timestamp < start || timestamp >= end || timestamp <= previous) {
      throw new RangeError(`月宿交宫表分片 ${name} 的交宫时间越界或未严格递增。`);
    }
    if (!validPalace(palace)) {
      throw new RangeError(`月宿交宫表分片 ${name} 的交宫宫位无效。`);
    }
    snapshot.push([timestamp, palace]);
    previous = timestamp;
  }
  return { startPalace: start_palace_index, boundaries: snapshot };
}

/** Lookup over the frozen manifest and shards. Each shard is validated and copied on first use. */
export function createMoonPalaceLookup(manifest: Manifest, shards: Readonly<Record<string, MoonPalaceShard>>) {
  if (manifest?.schema_version !== 1) throw new RangeError('月宿交宫表仅支持 schema_version 1。');
  const { start_utc, end_utc_exclusive } = manifest;
  const start = utcMilliseconds(start_utc, 'start_utc');
  const end = utcMilliseconds(end_utc_exclusive, 'end_utc_exclusive');
  if (start >= end) throw new RangeError('月宿交宫表 manifest 的时间范围无效。');
  if (!Array.isArray(manifest.shards) || manifest.shards.length === 0) {
    throw new RangeError('月宿交宫表 manifest 必须登记 shards。');
  }
  const names = new Set<string>();
  for (const name of manifest.shards) {
    if (typeof name !== 'string' || !/^(?:0|[1-9]\d?00)\.json$/.test(name) || names.has(name)) {
      throw new RangeError('月宿交宫表 manifest 登记了无效或重复的分片。');
    }
    names.add(name);
  }

  const cache = new Map<string, ReturnType<typeof validateShard>>();
  return (time: Date | number) => {
    const timestamp = typeof time === 'number' ? time : time.getTime();
    if (!Number.isSafeInteger(timestamp) || timestamp < start || timestamp >= end) {
      throw new RangeError(`月宿交宫表仅支持 [${start_utc}, ${end_utc_exclusive})。`);
    }
    const century = Math.floor(new Date(timestamp).getUTCFullYear() / 100) * 100;
    const name = century + '.json';
    let shard = cache.get(name);
    if (!shard) {
      if (!names.has(name) || !shards?.[name]) throw new RangeError(`月宿交宫表缺少分片：${name}。`);
      shard = validateShard(shards[name], name, Math.max(start, yearStart(century)), Math.min(end, yearStart(century + 100)));
      cache.set(name, shard);
    }

    let palace = shard.startPalace;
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
