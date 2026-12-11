export function BiFaCaseRow({ label, source, reason, generated, href }: {
  label: string; source?: string; reason?: string; generated: boolean; href: string | null;
}) {
  const citation = generated ? undefined : source;
  const explanation = !generated && reason && reason.trim().length >= 12 ? reason : undefined;
  const title = label.trim() || '案例';
  const content = <>
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:flex-nowrap">
      <span className={`badge badge-sm shrink-0 ${generated ? 'badge-ghost' : 'badge-primary badge-soft'}`}>{generated ? '程序验证案例' : '古籍案例'}</span>
      <strong className="min-w-0 break-words text-sm font-semibold text-base-content sm:truncate">{title}</strong>
      {href ? <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs text-primary">
        <span aria-hidden="true">↗</span>新窗口打开
      </span> : <span className="badge badge-warning badge-soft badge-sm shrink-0">原文参考盘 · 尚未完整复现</span>}
    </div>
    {(citation || explanation) && <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-base-content/55 sm:flex-nowrap">
      {citation && <span className="min-w-0 break-words">{citation}</span>}
      {citation && explanation && <span className="hidden text-base-content/35 md:inline">·</span>}
      {explanation && <span className="hidden min-w-0 truncate md:inline">— {explanation}</span>}
    </div>}
  </>;
  return href ? <a className="pan-case-row group block px-4 py-3 transition hover:bg-base-200/50 focus:outline-none focus-visible:bg-base-200/50"
    href={href} target="_blank" rel="noopener noreferrer" aria-label={title + ' · 打开排盘（新窗口）'}>{content}</a>
    : <div className="pan-case-row block px-4 py-3" aria-label={title}>{content}</div>;
}
