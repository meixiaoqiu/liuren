import { notFound } from 'next/navigation';
import knowledge from './knowledge-default.js';
import { LessonTrace } from './kejing/lesson-trace.js';
import { GuaMark, KeJingCaseCard, KeJingCorroboration } from './kejing/knowledge-mark.js';
import { BiFaCaseRow } from './bifa/case-row.js';
import { BiFaKnowledgeCard } from './bifa/knowledge-card.js';
import { Definition } from './kejing/definition.js';
import { GridTrace } from './kejing/grid-trace.js';
import { resolvePan } from './pan/create/people-input.js';

type Family = 'kejing' | 'bifa';
type Example = { label: string; source?: string; reason?: string; detail?: string };
type Case = Example & {
  datetime?: string; birth?: string; gender?: string; case_id?: string;
  status?: string; source_type?: string; replay_key?: string;
  people?: { role: string; birth_datetime: string; gender: string }[];
};
type Entry = {
  number: number; code: string; slug: string; name: string; summary: string; implemented: boolean; researched?: boolean;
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
const judgmentTitles = new Map([['increase', '增强'], ['reduce', '减损'], ['resolve', '例外'], ['neutral', '中性']]);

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
  const lesson = family === 'kejing';
  return <section className="knowledge-directory">
    <header>
      <h1>{lesson ? title : '毕法赋'}</h1>
      <p className="text-sm text-base-content/55">{lesson ? '按《六壬大全》原文课序排列' : '《毕法赋》百法'}</p>
    </header>
    {!lesson && <p className="mt-2 max-w-3xl text-sm leading-6 text-base-content/55">
      毕法体系与课经六十四课各自独立。同一种盘式可能同时属若干课经条目与若干毕法条目；毕法不通过课经判定反推，凡已研究之法由各自独立规则判定，未研究之法只显示编号与法名。
    </p>}
    <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">{getEntries().map((entry: Entry) => <li key={entry.slug}>
      <a href={entryPath(family, entry)} className="group block h-full transition hover:opacity-90">
        <div className="card pan-data-card h-full shadow-sm transition group-hover:bg-base-100 group-hover:shadow-md">
          <div className="card-body"><div className={`flex flex-col items-center justify-center text-center ${lesson ? 'min-h-52 sm:min-h-56' : 'min-h-44 sm:min-h-48'}`}>
            <p className="mb-2 text-xs tracking-[0.18em] text-base-content/40">第 {entry.number} {unit}</p>
            {lesson && entry.gua && entry.guaSymbol && <>
              <GuaMark gua={entry.gua} symbol={entry.guaSymbol} boxed={false} />
              <p className="mt-2 text-sm text-primary">{entry.gua}卦</p>
            </>}
            <h2 className="knowledge-directory-title mt-3 text-base font-semibold tracking-wide sm:text-lg">{entry.name}</h2>
            {!lesson && entry.summary && (entry.implemented || entry.researched) && <p className="mt-2 px-2 text-sm leading-6 text-base-content/60">{entry.summary}</p>}
            <span className="mt-2 text-xs text-base-content/55">{status(family, entry)}</span>
          </div></div>
        </div>
      </a>
    </li>)}</ul>
  </section>;
}

function casePath(example: Case, family: Family) {
  if (example.replay_key) return '/pan/create?' + new URLSearchParams({ example: example.replay_key });
  const { datetime, birth, gender } = example;
  if (!datetime || (family === 'kejing' && (!birth || !gender)) || (family === 'bifa' && example.status !== 'executable')) return null;
  if (example.status === 'reference_only' && !example.case_id) return null;
  const query = new URLSearchParams({ datetime });
  if (birth) query.set('birth', birth);
  if (gender) query.set('gender', gender);
  example.people?.forEach((person, i) => {
    for (const key of ['role', 'birth_datetime', 'gender'] as const) query.set(`people[${i}][${key}]`, person[key]);
  });
  if (example.status === 'reference_only' && example.case_id) query.set('reference_case', example.case_id);
  return '/pan/create?' + query;
}

export function findPublicReplayCase(key: string) {
  if (!/^(?:kejing|bifa)-[a-z0-9-]+-[1-9][0-9]*$/.test(key)) return;
  for (const family of ['kejing', 'bifa'] as const) {
    for (const entry of families[family].getEntries() as Entry[]) {
      const example = entry.contributedCases?.find(row => row.replay_key === key);
      if (example?.datetime) return { ...example, datetime: example.datetime, href: entryPath(family, entry), name: entry.name };
    }
  }
}

function ExampleGroup({ title, cases, examples, family }: { title: string; cases: Case[]; examples: Example[]; family: Family }) {
  if (!cases.length && !examples.length) return null;
  return <section className="panel"><h2>{title}</h2>
    <div className={family === 'kejing' ? 'grid gap-3 md:grid-cols-2' : undefined}>
    {cases.map((example, index) => {
      const href = casePath(example, family);
      if (family === 'bifa') return <BiFaCaseRow key={index} {...example} href={href}
        generated={example.source_type === 'generated' || title === '程序验证课例'} />;
      if (family === 'kejing' && href) return <KeJingCaseCard key={index} {...example} href={href}
        kind={title} reference={example.status === 'reference_only'} />;
      return <div className="inset" key={index}>
        <h3>{example.label}</h3>
        {example.source && <p>{example.source}</p>}
        {example.status === 'reference_only' && <p>原文参考盘 · 尚未完整复现</p>}
        {example.reason && <p>{example.reason}</p>}
        {href && <a href={href}>打开案例盘</a>}
      </div>;
    })}
    {examples.map((example, index) => family === 'kejing' ? <KeJingCorroboration key={index} {...example} /> :
      <div className="inset" key={index}><h3>{example.label}</h3>{example.source && <p>{example.source}</p>}{example.reason && <p>{example.reason}</p>}</div>)}
    </div>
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

function standardCaseTrace(entry: Entry, hasGridDefinitions: boolean) {
  if (!hasGridDefinitions && (!entry.implemented || !knowledge.traceKeJing)) return;
  for (const example of [...entry.contributedCases ?? [], ...entry.daquanCases, ...entry.otherCases ?? []]) {
    if (example.status === 'reference_only' || !example.datetime || !example.birth || !example.gender) continue;
    const { pan } = resolvePan({ datetime: example.datetime, birthDatetime: example.birth, gender: example.gender, people: example.people ?? [] });
    if (!pan) continue;
    const matches = knowledge.evaluate(pan).kejing.matches;
    const match = matches.find(hit => hit.code === entry.code);
    const trace = match && knowledge.traceKeJing?.(match);
    const matchedGrids = matches.filter(hit => hit.marker === '格' && hit.group === entry.name.replace(/课$/u, '') + '课体')
      .map(hit => ({ name: hit.name, description: knowledge.presentGrid?.(hit) ?? hit.description }));
    if (match && (trace || hasGridDefinitions)) return { trace, label: example.label, matchedGrids };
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
  const grids = family === 'kejing' ? knowledge.gridDefinitions(entry.code) : [];
  const demonstration = family === 'kejing' ? standardCaseTrace(entry, grids.length > 0) : undefined;
  const definition = knowledge.definitionFor(family, entry.code);
  const hasStructuredDefinition = Boolean(definition?.foundations.length || definition?.judgments.length);
  const caseTrace = demonstration?.trace;
  const isFallback = caseTrace?.view === 'lesson-conditions' && caseTrace.sharedTemplate;
  const detailTrace = isFallback && hasStructuredDefinition ? undefined : caseTrace;
  const contributed = entry.contributedCases ?? [];
  const classicCases = [...entry.daquanCases, ...contributed.filter(item => item.source_type !== 'generated' && item.source_type !== 'other')];
  const referenceCases = [...entry.otherCases ?? entry.referenceOnlyCases ?? [], ...contributed.filter(item => item.source_type === 'other')];
  const generatedCases = [...entry.generatedCases ?? [], ...contributed.filter(item => item.source_type === 'generated')];
  return <article className="reading">
    <a className="knowledge-back" href={'/' + family}>← 返回{title}目录</a>
    <header className="knowledge-heading">
      <p className="muted">第 {entry.number} {unit} · {title}体系</p>
      {family === 'kejing' && entry.guaSymbol && !definition && !detailTrace && <div className="float-right ml-4"><GuaMark gua={entry.gua} symbol={entry.guaSymbol} /></div>}
      <h1>{entry.name}</h1>
      <span className="badge badge-soft badge-primary">{status(family, entry)}</span>
      {entry.gua && <p>配卦 · {entry.gua}</p>}
      {entry.summary && <p>{entry.summary}</p>}
    </header>
    {family === 'kejing' && (definition || detailTrace) && <section className="card bg-base-100 p-5 shadow-xs pan-data-card">
      <div className="flow-root">
        {entry.guaSymbol && <div className="float-right ml-4"><GuaMark gua={entry.gua} symbol={entry.guaSymbol} /></div>}
        <h2>{entry.name}</h2>
        {definition && <Definition name={entry.name} definition={definition} trace={detailTrace} />}
      </div>
      {detailTrace && demonstration && <details className="knowledge-case-trace mt-5 collapse collapse-plus border border-base-content/10">
        <summary className="collapse-title cursor-pointer"><strong>
          {isFallback ? '标准课例命中证据（非完整定义）'
            : `${detailTrace.view === 'lesson-conditions' ? detailTrace.title : entry.name + '判断'} · 标准课例判定细节`}
        </strong><p className="mt-1 text-xs text-base-content/45">{demonstration.label} · {isFallback
          ? '这里只展示当前课例实际命中的证据。' : '与排盘“解盘信息”复用同一判定模板'}</p></summary>
        <div className="collapse-content flow-root"><LessonTrace trace={detailTrace} hideConditions={hasStructuredDefinition} /></div>
      </details>}
    </section>}
    {family === 'bifa' && definition && <section className="panel"><BiFaKnowledgeCard title={entry.name} card={{
      summary: definition.description || entry.summary,
      conditions: definition.foundations,
      sections: [...definition.sections, ...definition.judgments.map(item => {
        const effect = judgmentTitles.get(item.effect ?? '');
        return { title: effect ? effect + ' · ' + item.label : item.label, content: item.description };
      })],
    }} /></section>}
    {(grids.length > 0 || Boolean(demonstration?.matchedGrids.length)) && <section className="panel" aria-label="格">
      <h2>格</h2>
      {grids.length > 0 && <p className="text-sm leading-6 text-base-content/50">以下为本课正式规则定义的全部格；标准课例实际命中项在下方单独标注。</p>}
      {grids.map(grid => <GridTrace key={grid.name} title={grid.name} detail={grid.description} />)}
      {Boolean(demonstration?.matchedGrids.length) && <div className="mt-4 alert alert-success alert-soft">
        <div><strong>标准课例当前命中：{demonstration?.matchedGrids.map(grid => grid.name).join('、')}</strong>
          {demonstration?.matchedGrids.map(grid => <span className="mt-1 block text-sm" key={grid.name}>{grid.description}</span>)}</div>
      </div>}
    </section>}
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
    <ExampleGroup title="正文课例" cases={classicCases}
      examples={[...entry.daquanExamples ?? [], ...entry.contributedExamples ?? []]} family={family} />
    <ExampleGroup title="参考盘与旁证" cases={referenceCases} examples={entry.otherExamples ?? []} family={family} />
    <ExampleGroup title="程序验证课例" cases={generatedCases} examples={[]} family={family} />
    <nav className="pagination" aria-label="相邻条目">
      {previous && <a href={entryPath(family, previous)}>上一篇 · {previous.name}</a>}
      {next && <a href={entryPath(family, next)}>下一篇 · {next.name}</a>}
    </nav>
  </article>;
}
