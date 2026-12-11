import { notFound } from 'next/navigation';
import { findPublicReferenceCase, findPublicReplayCase } from '../../knowledge-pages.js';
import { PanForm } from './people.js';
import { isGender, readPeople, resolvePan, type Query } from './people-input.js';
import { PanResult } from './result.js';
import { displayPan, displayRules } from './presentation.js';
import knowledge from '../../knowledge-default.js';

const defaultBirth = '1986-08-01T00:00';

function currentBeijingMinute() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'short',
  }).format(new Date()).replace(' ', 'T');
}

export default async function PanPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const replay = typeof query.example === 'string' ? findPublicReplayCase(query.example) : undefined;
  if (query.example !== undefined && (!replay || Object.keys(query).length !== 1)) notFound();
  const datetime = replay?.datetime ?? (typeof query.datetime === 'string' ? query.datetime : currentBeijingMinute());
  const birth = typeof query.birth === 'string' ? query.birth : defaultBirth;
  const gender = typeof query.gender === 'string' ? query.gender : 'male';
  const { people, invalid } = readPeople(query);
  const initial = { datetime, birthDatetime: birth, gender, people };
  const { pan, error } = replay ? resolvePan({
    datetime, birthDatetime: replay.birth ?? defaultBirth, gender: replay.gender ?? 'male', people: replay.people ?? [],
  }) : resolvePan(initial, {
    submitted: query.datetime !== undefined, invalidDatetime: Array.isArray(query.datetime),
    invalidBirth: Array.isArray(query.birth), invalidGender: Array.isArray(query.gender), invalid,
  });
  const reference = pan && (replay?.status === 'reference_only' ? replay : findPublicReferenceCase(query, people));
  const initialChart = pan ? { pan: displayPan(pan),
    rules: displayRules(knowledge.evaluate(pan), knowledge.integrated ? knowledge : undefined) } : undefined;
  return <div className="pan-page">
    <h1 className="sr-only">大六壬排盘</h1>
    <PanForm initial={{ ...initial, gender: isGender(gender) ? gender : 'male' }} fromQuery={Boolean(replay) || query.datetime !== undefined}
      initialError={error} initialChart={initialChart} replay={Boolean(replay)} integrated={knowledge.integrated}>
      {initialChart ? <div className="result">
        {reference && <aside className="panel">
          <p>原文参考盘 · 尚未完整复现</p>
          <a href={reference.href}>{reference.name} · {reference.label}</a>
        </aside>}
        <PanResult {...initialChart} integrated={knowledge.integrated} />
      </div> : <section className="panel grid min-h-96 place-items-center text-center">
        <div className="max-w-sm">
          <span aria-hidden="true" className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-primary/10 text-2xl text-primary">课</span>
          <h2>开始一次排盘</h2><p className="muted">选择起课时间并点击“立即排盘”，三传、四课与天地盘会在这里完整呈现。</p>
        </div>
      </section>}
    </PanForm>
  </div>;
}
