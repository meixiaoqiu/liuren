import { notFound } from 'next/navigation';
import knowledge from './knowledge-default.js';

type Family = 'kejing' | 'bifa';
type Example = { label: string; source?: string; reason?: string };
type Case = Example & {
  datetime?: string; birth?: string; gender?: string; case_id?: string;
  status?: string; people?: { role: string; birth_datetime: string; gender: string }[];
};
type Entry = {
  number: number; slug: string; name: string; summary: string; implemented: boolean; researched?: boolean;
  gua?: string | null; guaSymbol?: string | null;
  original: { status: string; heading: string | null; content: string | null };
  daquanCases: Case[]; otherCases?: Case[]; generatedCases?: Case[]; referenceOnlyCases?: Case[];
  daquanExamples?: Example[]; otherExamples?: Example[];
  contributedCases?: Case[]; contributedExamples?: Example[];
};
const families = {
  kejing: { title: '课经', unit: '课', getEntries: knowledge.keJingCatalog },
  bifa: { title: '毕法', unit: '法', getEntries: knowledge.biFaCatalog },
};

function entryPath(family: Family, entry: Entry) {
  return '/' + family + '/' + entry.slug;
}

function status(family: Family, entry: Entry) {
  if (entry.implemented) return '已实现';
  if (family === 'kejing') return '未实现';
  return entry.researched ? '已研究 · 未实现' : '尚未研究';
}

export function KnowledgeIndex({ family }: { family: Family }) {
  const { title, unit, getEntries } = families[family];
  return <>
    <h1>{title}</h1>
    <ul className="directory">{getEntries().map((entry: Entry) => <li key={entry.slug}>
      <a href={entryPath(family, entry)}><span className="muted">第 {entry.number} {unit}</span><strong>{entry.name}</strong>
        {entry.guaSymbol && <span className="order-first text-4xl leading-none text-primary" aria-label={entry.gua + '卦'}>{entry.guaSymbol}</span>}
        <span className="muted">{status(family, entry)}</span></a>
    </li>)}</ul>
  </>;
}

function casePath(example: Case, family: Family) {
  const { datetime, birth, gender } = example;
  if (!datetime || !birth || !gender || (family === 'bifa' && example.status !== 'executable')) return null;
  if (example.status === 'reference_only' && !example.case_id) return null;
  const query = new URLSearchParams({ datetime, birth, gender });
  example.people?.forEach((person, i) => {
    for (const key of ['role', 'birth_datetime', 'gender'] as const) query.set(`people[${i}][${key}]`, person[key]);
  });
  if (example.status === 'reference_only' && example.case_id) query.set('reference_case', example.case_id);
  return '/pan/create?' + query;
}

function ExampleGroup({ title, cases, examples, family }: { title: string; cases: Case[]; examples: Example[]; family: Family }) {
  if (!cases.length && !examples.length) return null;
  return <section className="panel"><h2>{title}</h2>
    {cases.map((example, index) => {
      const href = casePath(example, family);
      return <div className="inset" key={index}>
        <h3>{example.label}</h3>
        {example.source && <p>{example.source}</p>}
        {example.status === 'reference_only' && <p>原文参考盘 · 尚未完整复现</p>}
        {example.reason && <p>{example.reason}</p>}
        {href && <a href={href}>打开案例盘</a>}
      </div>;
    })}
    {examples.map((example, index) => <div className="inset" key={index}><h3>{example.label}</h3>
      {example.source && <p>{example.source}</p>}{example.reason && <p>{example.reason}</p>}</div>)}
  </section>;
}

export function findPublicReferenceCase(query: Record<string, string | string[] | undefined>, people: NonNullable<Case['people']>) {
  if (typeof query.reference_case !== 'string' || !query.reference_case) return undefined;
  const signature = (rows: NonNullable<Case['people']>) => rows.map(row =>
    JSON.stringify([row.role, row.birth_datetime, row.gender])).sort().join('\n');
  for (const entry of knowledge.keJingCatalog() as Entry[]) {
    const match = [...entry.daquanCases, ...entry.otherCases ?? [], ...entry.contributedCases ?? []].find(example =>
      example.status === 'reference_only' && example.case_id === query.reference_case &&
      example.datetime === query.datetime && example.birth === query.birth && example.gender === query.gender &&
      signature(example.people ?? []) === signature(people));
    if (match) return { name: entry.name, href: entryPath('kejing', entry), label: match.label };
  }
}

export async function KnowledgeDetail({ family, slug }: { family: Family; slug: string }) {
  const { title, unit, getEntries } = families[family];
  const entries: Entry[] = getEntries();
  const index = entries.findIndex(entry => entry.slug === slug);
  if (index === -1) notFound();
  const entry = entries[index];
  const previous = entries[index - 1];
  const next = entries[index + 1];
  return <article className="reading">
    <a className="knowledge-back" href={'/' + family}>← 返回{title}目录</a>
    <header className="knowledge-heading">
      <p className="muted">第 {entry.number} {unit} · {title}体系</p>
      <h1>{entry.name} {entry.guaSymbol}</h1>
      <span className="badge badge-soft badge-primary">{status(family, entry)}</span>
      {entry.gua && <p>配卦 · {entry.gua}</p>}
      {entry.summary && <p>{entry.summary}</p>}
    </header>
    <section className="panel"><h2>{family === 'kejing' ? '《六壬大全》原文' : '古籍原文'}</h2>
      {entry.original.status === 'missing' ? <div className="alert alert-soft alert-info">
        {entry.implemented
          ? '本条规则已实现，原文尚未公开。'
          : !knowledge.integrated && family === 'kejing'
            ? '当前公开资料尚未收录原文。当前未加载专家插件。'
            : '当前公开资料尚未收录原文。'}
      </div> : <>
        <h3>{entry.original.heading}</h3>
        {entry.original.status === 'excerpt' && <p>现存正文整理或摘录。</p>}
        <div className="source-text">{entry.original.content}</div>
      </>}
    </section>
    <ExampleGroup title="正文课例" cases={entry.daquanCases} examples={entry.daquanExamples ?? []} family={family} />
    <ExampleGroup title="参考盘与旁证" cases={entry.otherCases ?? entry.referenceOnlyCases ?? []} examples={entry.otherExamples ?? []} family={family} />
    <ExampleGroup title="程序验证课例" cases={entry.generatedCases ?? []} examples={[]} family={family} />
    <ExampleGroup title="古籍课例" cases={entry.contributedCases ?? []} examples={entry.contributedExamples ?? []} family={family} />
    <nav className="pagination" aria-label="相邻条目">
      {previous && <a href={entryPath(family, previous)}>上一篇 · {previous.name}</a>}
      {next && <a href={entryPath(family, next)}>下一篇 · {next.name}</a>}
    </nav>
  </article>;
}
