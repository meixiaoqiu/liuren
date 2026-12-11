const appearances = {
  success: ['✔️', 'font-bold text-base-content'],
  warning: ['⏳', 'font-medium text-base-content/70'],
  info: ['ℹ️', 'font-medium text-base-content/70'],
  neutral: ['❌', 'font-normal text-base-content/45'],
} as const;

export function KnowledgeStatus({ label, tone, size = 'text-sm' }: { label: string; tone: string; size?: string }) {
  const [icon, textClass] = Object.hasOwn(appearances, tone)
    ? appearances[tone as keyof typeof appearances] : appearances.neutral;
  return <span className={`flex items-center gap-1.5 ${size} ${textClass}`}>
    <span aria-hidden="true">{icon}</span>
    {label}
  </span>;
}
