import type { Pan } from './pan.js';

const pillars = [['niangan', 'nianzhi'], ['yuegan', 'yuezhi'], ['rigan', 'rizhi'], ['shigan', 'shizhi']] as const;
const lists = ['tianpan', 'sike', 'tianjiang'] as const;

export function createPanRecord(pan: Pan, input: string): Record<string, number | string> {
  const sizhu = Number('1' + pillars.map(([stem, branch]) => String(pan[stem]) + String(pan[branch]).padStart(2, '0')).join(''));
  const record: Record<string, number | string> = { shichen: input, sizhu, yuejiang: pan.yuejiang };
  for (const [stem, branch] of pillars) {
    record[stem] = pan[stem];
    record[branch] = pan[branch];
  }
  for (const key of lists) {
    pan[key].forEach((value, index) => { record[key + index] = value; });
  }
  for (const index of [0, 1, 2] as const) {
    record['sanchuan' + index] = pan[`sanchuan${index}`];
    record['xundun' + index] = pan[`xundun${index}`];
    record['liuqin' + index] = pan[`liuqin${index}`];
    record['sanchuan' + index + 'tianjiang'] = pan[`sanchuan${index}tianjiang`];
  }
  return { ...record, jiuzongmen: pan.jiuzongmen, xingnian: 0, nianming: 0, explain: '无' };
}

const quote = (value: string) => JSON.stringify(value).replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');

/** Canonical JSON for the frozen flat record (ASCII field names, integer/string values). */
export function serializePanRecord(record: Readonly<Record<string, number | string>>) {
  return '{' + Object.keys(record).sort().map(key => {
    const value = record[key];
    if (typeof value === 'number' && !Number.isSafeInteger(value)) throw new RangeError('盘面记录需要安全整数。');
    return quote(key) + ':' + (typeof value === 'string' ? quote(value) : String(value));
  }).join(',') + '}';
}

export async function stablePanHash(record: Readonly<Record<string, number | string>>) {
  const bytes = new TextEncoder().encode(serializePanRecord(record));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
