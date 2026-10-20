import { calculatePan, branches, generals, methods, stems } from '../src/core/index.js';

export default async function Home({ searchParams }: {
  searchParams: Promise<{ datetime?: string | string[] }>;
}) {
  const { datetime } = await searchParams;
  const input = typeof datetime === 'string' ? datetime : '';
  let pan: ReturnType<typeof calculatePan> | undefined;
  let error = '';
  if (input) {
    try {
      pan = calculatePan(input);
    } catch {
      error = '起课时间无效，请检查日期和时辰。';
    }
  }
  return <main>
    <h1>大六壬排盘</h1>
    <form method="get">
      <label>起课时间 <input name="datetime" type="datetime-local" required defaultValue={input} /></label>
      <button type="submit">排盘</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {pan && <section aria-label="盘面">
      <h2>四柱</h2><p>{pan.sizhu}</p>
      <h2>天地盘与天将</h2>
      <table><thead><tr><th>地盘</th><th>天盘</th><th>天将</th></tr></thead><tbody>
        {pan.tianpan.map((branch, ground) => <tr key={ground}>
          <th scope="row">{branches[ground]}</th><td>{branches[branch]}</td><td>{generals[pan.tianjiang[ground]]}</td>
        </tr>)}
      </tbody></table>
      <h2>四课</h2><p>{pan.sike.map((value, index) => index === 0 ? stems[value] : branches[value]).join('　')}</p>
      <h2>三传</h2><p>{[pan.sanchuan0, pan.sanchuan1, pan.sanchuan2].map(branch => branches[branch]).join('　')}</p>
      <p>{methods[pan.jiuzongmen]}</p>
    </section>}
  </main>;
}
