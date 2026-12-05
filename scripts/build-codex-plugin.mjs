import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const pluginRoot = fileURLToPath(new URL('../plugin/', import.meta.url));
const source = join(pluginRoot, 'sensai-ux');
const output = join(pluginRoot, 'codex');
const runtime = join(output, 'runtime');
const entryRoot = join(source, 'src', 'cli');
const commands = ['intake', 'methods', 'sampling', 'validate', 'review', 'feedback', 'checkpoint', 'eval'];

const stagedRuntime = mkdtempSync(join(output, '.runtime-build-'));
try {
  const cli = join(stagedRuntime, 'cli');
  mkdirSync(cli);
  const result = spawnSync(process.env.SENSAI_BUN || 'bun', [
    'build', '--target=bun', '--splitting', '--root', entryRoot, '--outdir', cli,
    ...commands.map((command) => join(entryRoot, `${command}.ts`)),
  ], { stdio: 'inherit' });
  if (result.error || result.status !== 0) {
    throw result.error ?? new Error('Could not bundle the Sensai CLI.');
  }
  chmodSync(stagedRuntime, 0o755);
  rmSync(runtime, { recursive: true, force: true });
  renameSync(stagedRuntime, runtime);
} finally {
  rmSync(stagedRuntime, { recursive: true, force: true });
}

for (const path of ['docs', 'plans', 'fixtures', 'SUPERVISOR.md', 'evals/BASELINE.md']) {
  cpSync(join(source, path), join(output, path), { recursive: true });
}
