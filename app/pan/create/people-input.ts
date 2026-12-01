import { calculatePan, withPeople } from '../../../src/core/index.js';

export const roles = { spouse: '配偶', father: '父亲', mother: '母亲', child: '子女', partner: '合作方', other: '其他' } as const;
export type Person = { role: string; birth_datetime: string; gender: string };
export type Query = Record<string, string | string[] | undefined>;

export function readPeople(query: Query) {
  const people = new Map<number, Person>();
  let invalid = false;
  for (const [key, value] of Object.entries(query)) {
    if (key !== 'people' && !key.startsWith('people[')) continue;
    const match = /^people\[(0|[1-9])\]\[(role|birth_datetime|gender)\]$/.exec(key);
    if (!match || typeof value !== 'string') {
      invalid = true;
      continue;
    }
    const index = Number(match[1]);
    const person = people.get(index) ?? { role: '', birth_datetime: '', gender: '' };
    person[match[2] as keyof Person] = value;
    people.set(index, person);
  }
  return { people: [...people].sort(([a], [b]) => a - b).map(([, person]) => person), invalid };
}

export type Inputs = { datetime: string; birthDatetime: string; gender: string; people: Person[] };
const minute = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
export const isGender = (value: string): value is 'male' | 'female' => value === 'male' || value === 'female';

export function resolvePan({ datetime, birthDatetime: birth, gender, people }: Inputs, flags: {
  submitted?: boolean; invalidDatetime?: boolean; invalidBirth?: boolean; invalidGender?: boolean; invalid?: boolean;
} = {}) {
  const { submitted = true, invalidDatetime, invalidBirth, invalidGender, invalid } = flags;
  let pan: ReturnType<typeof withPeople> | undefined;
  let error = '';
  if (submitted) {
    if (invalidDatetime || !minute.test(datetime)) error = '起课时间无效，请检查日期和时辰。';
    else if (invalidBirth || !minute.test(birth) || invalidGender || !isGender(gender)) error = '请填写有效的占者出生时间和性别。';
    else if (invalid || people.some(person => !Object.hasOwn(roles, person.role) || !minute.test(person.birth_datetime) || !isGender(person.gender))) error = '请检查相关人物的关系、出生时间和性别。最多可添加十名。';
    else {
      try {
        pan = withPeople(calculatePan(datetime), { birth_datetime: birth, gender }, people.map(person => ({
          birth_datetime: person.birth_datetime,
          gender: person.gender as 'male' | 'female',
          role: person.role as keyof typeof roles,
        })));
      } catch (cause) {
        const message = cause instanceof RangeError ? cause.message : '';
        error = ['出生时间不得晚于起课时间。', '相关人物最多十名，配偶最多一名。', '配偶性别应与占者性别不同。'].includes(message)
          ? message : '日期或时辰无效，请检查起课时间与出生时间。';
      }
    }
  }
  return { pan, error };
}
