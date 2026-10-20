import { SolarTime } from 'tyme4ts';

const shanghai = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function asShanghai(instant: number): string {
  const parts = Object.fromEntries(shanghai.formatToParts(instant).map(part => [part.type, part.value]));
  return parts.year.padStart(4, '0') + '-' + parts.month + '-' + parts.day + ' '
    + parts.hour + ':' + parts.minute + ':' + parts.second;
}

export function readTime(input: string) {
  const match = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(:\d{2})?(Z|[+-]\d{2}:\d{2})?$/.exec(input);
  if (!match || match[1].startsWith('0000-')) throw new RangeError('起课时间格式无效。');
  const wall = match[1] + 'T' + match[2] + (match[3] ?? ':00');
  const civilMilliseconds = Date.parse(wall + 'Z');
  if (!Number.isFinite(civilMilliseconds) || new Date(civilMilliseconds).toISOString().slice(0, 19) !== wall) {
    throw new RangeError('起课日期或时间无效。');
  }
  const instant = match[4] ? Date.parse(wall + match[4]) : civilMilliseconds;
  if (!Number.isFinite(instant)) throw new RangeError('起课时区无效。');
  let text = match[4] ? asShanghai(instant) : wall.replace('T', ' ');
  if (!match[4]) {
    // PHP advances local times in a spring-forward gap by the size of the gap.
    const before = instant - 86400000;
    const offsetBefore = Date.parse(asShanghai(before).replace(' ', 'T') + 'Z') - before;
    const candidate = asShanghai(instant - offsetBefore);
    if (candidate > text) {
      const after = instant + 86400000;
      const offsetAfter = Date.parse(asShanghai(after).replace(' ', 'T') + 'Z') - after;
      if (asShanghai(instant - offsetAfter) < text) text = candidate;
    }
  }
  const [year, month, day, hour, minute, second] = text.split(/[- :]/).map(Number);
  const solar = SolarTime.fromYmdHms(year, month, day, hour, minute, second);
  return { text, solar, hour };
}

export function formatSolar(time: SolarTime): string {
  return [time.getYear(), time.getMonth(), time.getDay()].map((n, i) => String(n).padStart(i ? 2 : 4, '0')).join('-')
    + ' ' + [time.getHour(), time.getMinute(), time.getSecond()].map(n => String(n).padStart(2, '0')).join(':');
}
