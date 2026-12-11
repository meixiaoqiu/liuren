import { KnowledgeStatus } from './knowledge-status.js';

type Status = { label: string; tone: string };
export type KnowledgeCondition = {
  marker?: string;
  title: string;
  description: string;
  status?: Status;
  detail?: string;
};
export type KnowledgeExample = {
  title: string;
  description: string;
  source: string;
  status: Status;
  url?: string;
};

export function KnowledgeConditions({ conditions }: { conditions: readonly KnowledgeCondition[] }) {
  if (!conditions.length) return null;
  return <section className="mt-5" aria-label="成立条件">
    <h3 className="text-sm font-semibold tracking-wide text-base-content/70">成立条件</h3>
    <ul className="mt-3 space-y-3" role="list">{conditions.map((condition, index) => <li key={index} className="flex items-start gap-3">
      <span className="grid size-7 shrink-0 place-items-center text-base" aria-hidden="true">{condition.marker ?? '⏺'}</span>
      <div className="w-full">
        <div className="flex flex-wrap items-center justify-between gap-2"><strong>{condition.title}</strong>{condition.status && <KnowledgeStatus {...condition.status} />}</div>
        <p className="mt-1 text-sm leading-6 text-base-content/65">{condition.description}</p>
        {condition.detail && <p className="mt-1 text-xs leading-5 text-base-content/55">当前盘：{condition.detail}</p>}
      </div>
    </li>)}</ul>
  </section>;
}

export function KnowledgeExamples({ examples }: { examples: readonly KnowledgeExample[] }) {
  if (!examples.length) return null;
  return <section className="mt-5" aria-label="相关案例">
    <h3 className="text-sm font-semibold tracking-wide text-base-content/70">相关案例</h3>
    <ul className="mt-3 space-y-3" role="list">{examples.map((example, index) => <li key={index}>
      <div className="flex flex-wrap items-center gap-2">
        <strong>{example.title}</strong><span className="text-xs text-base-content/55">{example.source}</span>
        <KnowledgeStatus {...example.status} size="text-xs" />
      </div>
      <p className="mt-1 text-sm leading-6 text-base-content/60">{example.description}</p>
      {example.url && <a className="mt-2 btn btn-ghost btn-xs" href={example.url}>查看排盘</a>}
    </li>)}</ul>
  </section>;
}
