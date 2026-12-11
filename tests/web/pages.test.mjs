import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { gunzipSync } from 'node:zlib';

const frozenCatalog = JSON.parse(gunzipSync(readFileSync(
  new URL('../Fixtures/php-final-knowledge.ndjson.gz', import.meta.url),
)).toString('utf8').split(/\r?\n/, 1)[0]);

let server;
let baseUrl;
let workerState;
before(async () => {
  const socket = createServer().listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const { port } = socket.address();
  await new Promise((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
  baseUrl = 'http://127.0.0.1:' + port;
  const args = ['--hostname', '127.0.0.1', '--port', String(port)];
  let command = ['node_modules/vinext/dist/cli.js', 'start', ...args];
  if (process.env.LIUREN_TEST_WORKER === '1') {
    workerState = await mkdtemp(join(await realpath(tmpdir()), 'liuren-worker-'));
    command = ['node_modules/wrangler/bin/wrangler.js', 'dev', '--config', 'dist/server/wrangler.json',
      '--local', '--ip', '127.0.0.1', '--port', String(port), '--inspector-port', '0', '--persist-to', workerState];
  }
  const [cli, ...flags] = command;
  const script = fileURLToPath(new URL('../../' + cli, import.meta.url));
  server = spawn(process.execPath, [script, ...flags], {
    stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
  });
  let log = '';
  server.stdout.on('data', chunk => { log += chunk; });
  server.stderr.on('data', chunk => { log += chunk; });
  server.on('error', error => { log += String(error); });
  for (let attempt = 0; attempt < 100 && server.exitCode === null; attempt++) {
    try {
      const response = await fetch(baseUrl, { signal: AbortSignal.timeout(1000) });
      await response.text();
      return;
    } catch {
      await delay(100);
    }
  }
  assert.fail('Production server failed to start: ' + log);
});
after(async () => {
  if (server && server.pid && server.exitCode === null) {
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }
  if (workerState) {
    assert.equal(dirname(await realpath(workerState)), await realpath(tmpdir()));
    await rm(workerState, { recursive: true, maxRetries: 8, retryDelay: 100 });
  }
});

async function get(path, status = 200) {
  const response = await fetch(baseUrl + path, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
  assert.equal(response.status, status, path);
  return response.text();
}
const visible = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<!--.*?-->/g, '').replace(/<[^>]*>/g, '');
function chinesePresentation(html) {
  assert.doesNotMatch(visible(html), /selection\.|sanchuan\.|reference_only|lesson_pattern|candidate_lesson|App\\|Livewire|\bundefined\b|\bNaN\b/i);
}

test('homepage, navigation and all 20 public reference tables are available', async () => {
  const html = await get('/');
  const bundles = [...new Set([...html.matchAll(/["'](\/_next\/[^"' ]+\.(?:js|css))["']/g)].map(match => match[1]))];
  assert.ok(bundles.some(path => path.endsWith('.js')) && bundles.some(path => path.endsWith('.css')));
  for (const path of [...bundles, '/favicon.ico', '/robots.txt']) {
    const asset = await fetch(baseUrl + path, { signal: AbortSignal.timeout(10000) });
    assert.equal(asset.status, 200, path);
    assert.doesNotMatch(asset.headers.get('content-type') ?? '', /text\/html/, path);
    await asset.arrayBuffer();
  }
  for (const path of ['/pan/create', '/kejing', '/bifa', '/reference', '/about']) assert.ok(html.includes('href="' + path + '"'));
  assert.match(visible(html), /设置起课信息.*年命、行年/);
  const about = await get('/about');
  assert.match(visible(about), /Open-source Liuren pan creation and study tools\..*Project checks.*License/);
  assert.match(about, /href="\/admin"/);
  const reference = await get('/reference');
  for (const anchor of ['categories', 'stems-branches', 'elements', 'lodgings', 'relations',
    'prosperity', 'voids', 'month-generals', 'heavenly-generals', 'shensha']) {
    assert.ok(reference.includes('href="#' + anchor + '"'));
    assert.ok(reference.includes('id="' + anchor + '"'));
  }
  for (const label of ['天干阴阳五行', '地支阴阳五行', '十干寄宫', '六合', '六冲', '六害', '六破',
    '相克', '旺相休囚死', '十二月将', '灾厄课', '三丘五墓', '辰、未、戌、丑土旺阶段',
    '丧车又名丧魂', '五墓为三丘冲位']) {
    assert.ok(visible(reference).includes(label), label);
  }
  chinesePresentation(reference);
});

test('every frozen directory slug and number is served in order with case and source states', async () => {
  for (const [family, entries, unit, status] of [
    ['kejing', frozenCatalog.lessons, '课', '当前未加载专家插件'],
    ['bifa', frozenCatalog.laws, '法', '尚未研究'],
  ]) {
    const directory = await get('/' + family);
    let offset = -1;
    for (const [index, entry] of entries.entries()) {
      const path = '/' + family + '/' + entry.slug;
      const nextOffset = directory.indexOf('href="' + path + '"');
      assert.ok(nextOffset > offset, path);
      offset = nextOffset;
      const page = await get(path);
      const text = visible(page);
      assert.ok(text.includes('第 ' + entry.number + ' ' + unit + ' · ' + (family === 'kejing' ? '课经' : '毕法') + '体系'), path);
      assert.ok(page.includes('<h1>' + entry.name), path);
      assert.ok(text.includes(status), path);
      assert.ok(text.includes('当前公开资料尚未收录原文'), path);
      assert.doesNotMatch(text, /打开案例盘|打开完整研究记录/);
      if (index > 0) assert.ok(page.includes('href="/' + family + '/' + entries[index - 1].slug + '"'));
      if (index < entries.length - 1) assert.ok(page.includes('href="/' + family + '/' + entries[index + 1].slug + '"'));
      chinesePresentation(page);
    }
    assert.match(visible(await get('/' + family + '/unknown-slug', 404)), /未找到页面/);
  }
  assert.match(visible(await get('/admin', 404)), /未找到页面/);
});

test('shared chart links render fate, rules and Chinese evidence without accepting unregistered cases', async () => {
  const query = new URLSearchParams({
    datetime: '2000-05-18T03:24', birth: '1952-06-01T00:00', gender: 'male',
    'people[0][role]': 'spouse', 'people[0][birth_datetime]': '1967-06-01T00:00',
    'people[0][gender]': 'female', reference_case: 'fake-case',
  });
  const response = await fetch(baseUrl + '/pan/create?' + query);
  assert.equal(response.status, 200);
  assert.doesNotMatch(response.headers.get('cache-control') ?? '', /public|s-maxage/i);
  const html = await response.text();
  assert.match(html, /<meta name="referrer" content="no-referrer"/);
  const text = visible(html);
  for (const label of ['配偶女未', '年命行年', '三传', '四课', '天地盘', '课经命中', '涉害过程', '当前公开版尚无可自动判定的毕法规则']) {
    assert.ok(text.includes(label), label);
  }
  for (const label of ['逐课比较涉历归本途中所遇克贼', '涉历路径', '克贼明细', '最终取用']) {
    assert.ok(visible(html).includes(label), label);
  }
  assert.match(html, /aria-labelledby="shehai-process-heading"/);
  assert.doesNotMatch(text, /原文参考盘/);
  chinesePresentation(html);
  for (const datetime of ['2000-01-11T13:00', '2000-01-08T13:39']) {
    const fanyin = visible(await get('/pan/create?datetime=' + datetime));
    assert.match(fanyin, /返吟/);
    assert.doesNotMatch(fanyin, /涉害课|重审课/);
  }
});

test('chart input errors preserve the form and suppress calculation results', async () => {
  const base = { datetime: '2000-03-15T13:00', birth: '1952-06-01T00:00', gender: 'male' };
  const spouse = index => ({
    [`people[${index}][role]`]: 'spouse', [`people[${index}][birth_datetime]`]: '1967-06-01T00:00', [`people[${index}][gender]`]: 'female',
  });
  const cases = [
    [{ datetime: 'bad' }, '起课时间无效'],
    [{ datetime: '2000-02-31T12:00' }, '日期或时辰无效'],
    [{ birth: '2001-01-01T00:00' }, '出生时间不得晚于起课时间'],
    [{ ...spouse(0), 'people[0][gender]': 'male' }, '配偶性别应与占者性别不同'],
    [{ ...spouse(0), ...spouse(1) }, '配偶最多一名'],
    [{ ...spouse(10) }, '最多可添加十名'],
  ];
  for (const [change, message] of cases) {
    const html = await get('/pan/create?' + new URLSearchParams({ ...base, ...change }));
    assert.match(html, /role="alert"/);
    assert.ok(visible(html).includes(message), message);
    assert.ok(visible(html).includes('立即排盘'));
    assert.doesNotMatch(visible(html), /课经命中/);
    chinesePresentation(html);
  }
});
