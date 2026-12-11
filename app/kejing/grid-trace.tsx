export function GridTrace({ title, detail }: { title: string; detail?: string }) {
  return <section className="pan-block mt-4 overflow-hidden bg-base-200/45" aria-label={title} data-grid-trace="">
    <div className="px-4 py-4 sm:px-5">
      <h4 className="text-sm font-semibold tracking-wide text-base-content/70">{title}</h4>
      {detail !== undefined && <p className="mt-2 text-sm leading-6 text-base-content/65">{detail}</p>}
    </div>
  </section>;
}
