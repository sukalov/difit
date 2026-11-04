import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { prepareFork } from '../skills/difit/scripts/run.mjs';

/** @param {string} cwd @param {...string} args */
function git(cwd, ...args) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

void test('fork updates, cache reuse, failure recovery and concurrent preparation', async () => {
  const temp = mkdtempSync(join(tmpdir(), 'difit-fork-test-'));
  const originalPath = process.env.PATH;
  const originalLog = process.env.DIFIT_TEST_LOG;
  const originalFail = process.env.DIFIT_TEST_BUILD_FAIL;
  try {
    const source = join(temp, 'source');
    const remote = join(temp, 'remote.git');
    const cache = join(temp, 'cache');
    const bin = join(temp, 'bin');
    const log = join(temp, 'build.log');
    mkdirSync(source);
    mkdirSync(bin);
    git(source, 'init', '-b', 'main');
    git(temp, 'init', '--bare', remote);
    git(source, 'config', 'user.name', 'Fork launcher test');
    git(source, 'config', 'user.email', 'test@example.invalid');
    git(source, 'remote', 'add', 'origin', remote);
    writeFileSync(join(source, 'message'), 'first fork UI');
    const push = () => {
      git(source, 'add', '.');
      git(source, 'commit', '-m', 'test update');
      git(source, 'push', 'origin', 'main');
      return git(source, 'rev-parse', 'HEAD');
    };
    writeFileSync(
      join(bin, 'pnpm'),
      `#!/usr/bin/env node
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
appendFileSync(process.env.DIFIT_TEST_LOG, JSON.stringify(process.argv.slice(2)) + '\\n');
if (process.argv[2] === 'install') {
  if (!process.argv.includes('--frozen-lockfile') || !process.argv.includes('--ignore-scripts')) process.exit(9);
} else {
  if (process.env.DIFIT_TEST_BUILD_FAIL === '1') process.exit(7);
  mkdirSync('dist/cli', { recursive: true });
  mkdirSync('dist/client', { recursive: true });
  writeFileSync('dist/cli/index.js', readFileSync('message'));
  writeFileSync('dist/client/index.html', readFileSync('message'));
}
`,
      { mode: 0o755 },
    );
    // Node treats the extensionless fake pnpm as ESM inside this test fixture.
    writeFileSync(join(bin, 'package.json'), '{"type":"module"}');
    process.env.PATH = bin + ':' + originalPath;
    process.env.DIFIT_TEST_LOG = log;
    const options = { repository: remote, cacheDir: cache };
    const firstCommit = push();
    const first = await prepareFork(options);
    assert.equal(first.commit, firstCommit);
    assert.equal(readFileSync(first.cli, 'utf8'), 'first fork UI');
    const buildLog = readFileSync(log, 'utf8');
    assert.deepEqual(await prepareFork(options), first);
    assert.equal(readFileSync(log, 'utf8'), buildLog, 'same commit must not reinstall or rebuild');
    writeFileSync(join(source, 'message'), 'second fork UI');
    const secondCommit = push();
    const second = await prepareFork(options);
    assert.equal(second.commit, secondCommit);
    assert.notEqual(second.cli, first.cli);
    assert.equal(readFileSync(second.cli, 'utf8'), 'second fork UI');
    assert.equal(
      readFileSync(first.cli, 'utf8'),
      'first fork UI',
      'existing processes retain immutable code',
    );
    writeFileSync(join(source, 'message'), 'build retry');
    push();
    process.env.DIFIT_TEST_BUILD_FAIL = '1';
    await assert.rejects(prepareFork(options), /No older-build fallback/);
    delete process.env.DIFIT_TEST_BUILD_FAIL;
    const recovered = await prepareFork(options);
    assert.equal(readFileSync(recovered.cli, 'utf8'), 'build retry');
    await assert.rejects(
      prepareFork({ ...options, repository: join(temp, 'missing.git') }),
      /No older-build fallback/,
    );
    const concurrentCache = join(temp, 'concurrent');
    const launcher = resolve('skills/difit/scripts/run.mjs');
    const childCode = `import { prepareFork } from ${JSON.stringify('file://' + launcher)}; console.log(JSON.stringify(await prepareFork(${JSON.stringify({ repository: remote, cacheDir: concurrentCache })})));`;
    const start = () =>
      new Promise((accept, reject) => {
        const child = spawn(process.execPath, ['--input-type=module', '-e', childCode], {
          stdio: ['ignore', 'pipe', 'pipe'],
        });
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', (chunk) => {
          stdout += chunk;
        });
        child.stderr.on('data', (chunk) => {
          stderr += chunk;
        });
        child.on('error', reject);
        child.on('close', (code) =>
          code === 0 ? accept(JSON.parse(stdout)) : reject(new Error(stderr)),
        );
      });
    const before = readFileSync(log, 'utf8').split('\n').length;
    const concurrent = await Promise.all([start(), start()]);
    assert.deepEqual(concurrent[0], concurrent[1]);
    assert.equal(
      readFileSync(log, 'utf8').split('\n').length - before,
      2,
      'two agents share one install and build',
    );
    assert.equal(readFileSync(join(source, 'message'), 'utf8'), 'build retry');
    assert.equal(
      git(source, 'status', '--porcelain'),
      '',
      'user development checkout is unchanged',
    );
    assert.equal(
      readFileSync('skills/difit/scripts/run.mjs', 'utf8'),
      readFileSync('skills/difit-review/scripts/run.mjs', 'utf8'),
    );
    assert.ok(dirname(recovered.cli).startsWith(cache));
  } finally {
    process.env.PATH = originalPath;
    if (originalLog === undefined) delete process.env.DIFIT_TEST_LOG;
    else process.env.DIFIT_TEST_LOG = originalLog;
    if (originalFail === undefined) delete process.env.DIFIT_TEST_BUILD_FAIL;
    else process.env.DIFIT_TEST_BUILD_FAIL = originalFail;
    rmSync(temp, { recursive: true, force: true });
  }
});
