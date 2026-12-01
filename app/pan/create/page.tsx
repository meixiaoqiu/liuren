import { findPublicReferenceCase } from '../../knowledge-pages.js';
import { PanForm } from './people.js';
import { isGender, readPeople, resolvePan, type Query } from './people-input.js';
import { PanResult } from './result.js';

const defaultBirth = '1986-08-01T00:00';

function currentBeijingMinute() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'short',
  }).format(new Date()).replace(' ', 'T');
}

export default async function PanPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const datetime = typeof query.datetime === 'string' ? query.datetime : currentBeijingMinute();
  const birth = typeof query.birth === 'string' ? query.birth : defaultBirth;
  const gender = typeof query.gender === 'string' ? query.gender : 'male';
  const { people, invalid } = readPeople(query);
  const initial = { datetime, birthDatetime: birth, gender, people };
  const { pan, error } = resolvePan(initial, {
    submitted: query.datetime !== undefined, invalidDatetime: Array.isArray(query.datetime),
    invalidBirth: Array.isArray(query.birth), invalidGender: Array.isArray(query.gender), invalid,
  });
  const reference = pan && findPublicReferenceCase(query, people);
  return <>
    <h1>大六壬排盘</h1>
    <PanForm initial={{ ...initial, gender: isGender(gender) ? gender : 'male' }} fromQuery={query.datetime !== undefined} initialError={error}>
      {pan ? <div className="result">
        {reference && <aside className="panel">
          <p>原文参考盘 · 尚未完整复现</p>
          <a href={reference.href}>{reference.name} · {reference.label}</a>
        </aside>}
        <PanResult pan={pan} />
      </div> : <section className="panel empty"><h2>盘面</h2><p>填写时间和占者资料后排盘。</p></section>}
    </PanForm>
  </>;
}
