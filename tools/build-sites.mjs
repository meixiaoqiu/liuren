import { copyFile, lstat, mkdir, realpath, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const dist = join(root, 'dist');
const previousBuild = await lstat(dist, { throwIfNoEntry: false });
if (previousBuild) {
  if (!previousBuild.isDirectory() || previousBuild.isSymbolicLink() || await realpath(dist) !== dist) {
    throw new Error('Expected a regular dist directory within this checkout.');
  }
  await rm(dist, { recursive: true });
}

const cli = join(root, 'node_modules', 'vinext', 'dist', 'cli.js');
const build = spawnSync(process.execPath, [cli, 'build'], {
  cwd: root, stdio: 'inherit', env: { ...process.env, LIUREN_SITES_BUILD: '1' },
});
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

const output = join(dist, '.openai');
await mkdir(output, { recursive: true });
await copyFile(join(root, '.openai', 'hosting.json'), join(output, 'hosting.json'));
