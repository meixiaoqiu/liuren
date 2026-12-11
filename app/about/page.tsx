export const metadata = { title: '关于大六壬' };

export default function AboutPage() {
  return <div className="project-about" lang="en">
    <link rel="stylesheet" href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" />
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-8">
      <nav className="flex items-center justify-between" aria-label="项目导航">
        <a href="/" className="flex items-center gap-3"><span className="project-mark">LR</span><span>Laravel</span></a>
        <a className="project-outline" href="/admin">Admin</a>
      </nav>
      <section className="grid flex-1 items-center gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="project-eyebrow">Da Liu Ren</p>
          <h1>Open-source Liuren pan creation and study tools.</h1>
          <p className="project-description">Liuren combines Laravel, Filament, and Livewire to create, store, and inspect Da Liu Ren pan records. The repository includes regression tests that protect core pan creation output during framework upgrades and refactors.</p>
          <div className="mt-8 flex flex-wrap gap-3"><a className="project-button" href="/admin">Open Admin</a></div>
        </div>
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl shadow-black/30">
          <h2>Project checks</h2>
          <dl>{[['Core regression', 'PanResource golden fixtures'], ['Framework', 'Laravel 13 / Filament 5'], ['License', 'MIT']].map(([term, value]) =>
            <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
        </section>
      </section>
    </div>
  </div>;
}
