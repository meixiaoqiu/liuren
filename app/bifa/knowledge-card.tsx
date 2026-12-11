import type { BiFaCard } from '../../src/core/index.js';
import { KnowledgeStatus } from '../knowledge-status.js';
import { KnowledgeConditions, KnowledgeExamples, type KnowledgeExample } from '../knowledge-sections.js';

type Evidence = { label: string; detail: string };

function CardIcon({ type }: { type: 'evidence' | 'section' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" className="size-6 shrink-0">
    {type === 'evidence' ? <path d="M9 18h6m-5 3h4M9 15.7a6 6 0 1 1 6 0V18H9v-2.3Z" /> :
      <path d="M12 11v5m0-8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />}
  </svg>;
}

export function BiFaKnowledgeCard({ title, card, href, examples = [], evidence = [] }: {
  title: string; card: BiFaCard; href?: string; examples?: readonly KnowledgeExample[]; evidence?: readonly Evidence[];
}) {
  return <>
    <div className="flex h-9 shrink-0 items-stretch">
      <span className="grid size-9 place-items-center bg-neutral text-sm font-semibold text-neutral-content">毕</span>
      <h2 className="flex items-center bg-primary/12 px-2.5 text-sm font-semibold text-primary">{title}</h2>
    </div>
    {card.summary && <p className="mt-2 max-w-3xl text-sm leading-7 text-base-content/65">{card.summary}</p>}
    {card.status && <div className="mt-3"><KnowledgeStatus {...card.status} /></div>}
    <KnowledgeConditions conditions={card.conditions} />
    {evidence.length > 0 && <section className="mt-4" aria-label="命中依据">
      <h3 className="text-sm font-semibold tracking-wide text-base-content/70">命中依据</h3>
      <div className="mt-3 space-y-2">{evidence.map(({ label, detail }, index) => <div className="alert alert-soft" key={index}>
        <CardIcon type="evidence" /><div><strong>{label}</strong><p className="mt-1 text-sm leading-6 text-base-content/65">{detail}</p></div>
      </div>)}</div>
    </section>}
    {card.sections.length > 0 && <section className="mt-5 space-y-3" aria-label="补充说明">{card.sections.map(({ title, content }, index) =>
      <div className="alert alert-soft" key={index}><CardIcon type="section" /><div><strong>{title}</strong><p className="mt-1 text-sm leading-6">{content}</p></div></div>
    )}</section>}
    <KnowledgeExamples examples={examples} />
    {href && <div className="mt-4 flex flex-wrap justify-end gap-2"><a className="btn btn-ghost btn-sm" href={href}>查看本法详解 <span aria-hidden="true">→</span></a></div>}
  </>;
}
