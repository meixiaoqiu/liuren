import { formatSolar, readTime } from './calendar.js';
import { branchElements, mod, stemElements } from './correspondences.js';
import { xunHead, type Pan } from './pan.js';

export function sexagenaryDayIndex(pan: Pick<Pan, 'rigan' | 'rizhi'>): number | null {
  for (let index = 0; index < 60; index++) {
    if (index % 10 === pan.rigan && index % 12 === pan.rizhi) return index;
  }
  return null;
}

export function isBranchXunVoid(pan: Pick<Pan, 'rigan' | 'rizhi'>, branch: number): boolean | null {
  const day = sexagenaryDayIndex(pan);
  if (day === null || !Number.isInteger(branch) || branch < 0 || branch > 11) return null;
  return mod(branch - xunHead(day), 12) >= 10;
}

export function seasonalPeriod(calculationTime: string) {
  const { solar } = readTime(calculationTime);
  const term = solar.getTerm();
  let next = term.next(1);
  while (![3, 9, 15, 21].includes(next.getIndex())) next = next.next(1);
  const nextSeason = next.getJulianDay().getSolarTime();
  const soil = nextSeason.next(-18 * 86400);
  if (!solar.isBefore(soil)) {
    return {
      key: 'soil', name: '四季土旺', wang: 2, xiang: 3,
      starts_at: formatSolar(soil), ends_at: formatSolar(nextSeason),
      implementation: '下一个四立精确交节时刻前推十八个整日',
    };
  }
  const index = term.getIndex();
  const [key, name, wang, xiang] = index < 3 || index >= 21 ? ['winter', '冬季', 4, 0] as const
    : index < 9 ? ['spring', '春季', 0, 1] as const
    : index < 15 ? ['summer', '夏季', 1, 2] as const : ['autumn', '秋季', 3, 4] as const;
  return {
    key, name, wang, xiang, starts_at: formatSolar(next.next(-6).getJulianDay().getSolarTime()),
    ends_at: formatSolar(soil), implementation: '四立交节至本季土旺开始时刻',
  };
}

const states = ['旺', '相', '死', '囚', '休'] as const;
export function seasonalState(calculationTime: string, kind: 'stem' | 'branch', index: number) {
  const element = (kind === 'stem' ? stemElements : branchElements)[index];
  return element === undefined ? null : states[mod(element - seasonalPeriod(calculationTime).wang, 5)];
}

export function shensha(month: number, year: number) {
  // The seasonal group follows month branches, independently of the soil period.
  const season = Math.floor(mod(month - 2, 12) / 3);
  return {
    sangche: [7, 4, 1, 10][mod(month + 2, 4)],
    youhun: mod(month + 9, 12),
    fuyang: [9, 6, 3, 0][mod(month + 2, 4)],
    bingfu: mod(year - 1, 12),
    sangmen: mod(year + 2, 12),
    diaoke: mod(year - 2, 12),
    sanqiu: [1, 4, 7, 10][season],
    wumu: [7, 10, 1, 4][season],
    suihu: mod(year - 4, 12),
  };
}

export type Gender = 'male' | 'female';
type Role = 'spouse' | 'father' | 'mother' | 'child' | 'partner' | 'other';
export type PersonInput = { birth_datetime: string; gender: Gender };

export function calculateFate(birthYear: number, currentYear: number, gender: Gender) {
  if (![birthYear, currentYear].every(index => Number.isInteger(index) && index >= 0 && index < 60)) {
    throw new RangeError('Year indices must be valid sexagenary indices (0-59).');
  }
  if (gender !== 'male' && gender !== 'female') throw new RangeError('Gender must be male or female.');
  const delta = mod(currentYear - birthYear, 60);
  const moving = mod(gender === 'male' ? 2 + delta : 8 - delta, 60);
  return { nianming: birthYear % 12, xingnian: moving % 12, xingnian_gan: moving % 10 };
}

export function withPeople(pan: Pan, querent: PersonInput, others: (PersonInput & { role: Role })[] = []) {
  if (others.length > 10 || others.filter(person => person.role === 'spouse').length > 1) {
    throw new RangeError('相关人物最多十名，配偶最多一名。');
  }
  const personFacts = (person: PersonInput, role: Role | 'querent') => {
    const birth = readTime(person.birth_datetime);
    if (birth.text > pan.calculationTime) throw new RangeError('出生时间不得晚于起课时间。');
    const year = birth.solar.getLunarHour().getEightChar().getYear().getIndex();
    return { role, birth_datetime: person.birth_datetime, gender: person.gender, ...calculateFate(year, pan.nian_index, person.gender) };
  };
  const principal = personFacts(querent, 'querent');
  const people = [principal, ...others.map(person => {
    if (!['spouse', 'father', 'mother', 'child', 'partner', 'other'].includes(person.role)) throw new RangeError('人物关系无效。');
    if (person.role === 'spouse' && person.gender === querent.gender) throw new RangeError('配偶性别应与占者性别不同。');
    return personFacts(person, person.role);
  })];
  const { nianming, xingnian, xingnian_gan } = principal;
  return { ...structuredClone(pan), nianming, xingnian, xingnian_gan, context: { people } };
}
