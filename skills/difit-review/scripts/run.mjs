#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const repository = 'https://github.com/sukalov/difit.git';
const branch = 'main';
const defaultCache = join(
  process.env.XDG_CACHE_HOME || join(homedir(), '.cache'),
  'difit-fork/sukalov-difit',
);

/** @param {string} command @param {string[]} args @param {string} cwd */
function run(command, args, cwd, capture = false) {
  const result = spawnSync(command, args, {
    cwd,
    env: {
      ...process.env,
      CI: 'true',
      NODE_ENV: 'development',
      GIT_TERMINAL_PROMPT: '0',
      npm_config_ignore_scripts: 'true',
      npm_config_ignore_workspace: 'true',
    },
    encoding: 'utf8',
    stdio: ['ignore', capture ? 'pipe' : 2, 2],
    timeout: 600_000,
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(
      `${command} ${args[0]} failed (${result.status ?? result.signal}). No older-build fallback was attempted.`,
    );
  return result.stdout?.trim();
}

/** @param {string} cache */
async function acquireLock(cache) {
  const lock = join(cache, 'prepare.lock');
  const deadline = Date.now() + 900_000;
  while (true) {
    try {
      mkdirSync(lock);
      writeFileSync(join(lock, 'pid'), String(process.pid));
      return () => rmSync(lock, { recursive: true, force: true });
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      try {
        const pid = Number(readFileSync(join(lock, 'pid'), 'utf8'));
        if (!Number.isInteger(pid) || pid <= 0) throw new Error('Invalid lock owner');
        process.kill(pid, 0);
      } catch (ownerError) {
        // Allow a just-created lock directory time to acquire its owner file.
        let incomplete = false;
        try {
          incomplete = ownerError.code === 'ENOENT' && Date.now() - statSync(lock).mtimeMs > 30_000;
        } catch (statError) {
          if (statError.code === 'ENOENT') continue;
          throw statError;
        }
        if (ownerError.code === 'ESRCH' || incomplete) {
          rmSync(lock, { recursive: true, force: true });
          continue;
        }
      }
      if (Date.now() > deadline) throw new Error('Timed out waiting for another Difit build.');
      await delay(200);
    }
  }
}

// Integration tests supply a local Git remote and an isolated cache.
/** @param {{ repository?: string, branch?: string, cacheDir?: string }} options */
export async function prepareFork(options = {}) {
  const source = options.repository ?? repository;
  const sourceBranch = options.branch ?? branch;
  const cache = resolve(options.cacheDir ?? process.env.DIFIT_FORK_CACHE_DIR ?? defaultCache);
  mkdirSync(cache, { recursive: true });
  const unlock = await acquireLock(cache);
  try {
    const mirror = join(cache, 'repository.git');
    if (!existsSync(mirror)) run('git', ['init', '--bare', mirror], cache);
    run(
      'git',
      [
        '--git-dir',
        mirror,
        'fetch',
        '--no-tags',
        '--depth=1',
        source,
        `+refs/heads/${sourceBranch}:refs/heads/tracked`,
      ],
      cache,
    );
    const commit = run(
      'git',
      ['--git-dir', mirror, 'rev-parse', 'refs/heads/tracked^{commit}'],
      cache,
      true,
    );
    const release = join(
      cache,
      'builds',
      `${commit}-${process.platform}-${process.arch}-node${process.versions.node.split('.')[0]}`,
    );
    const cli = join(release, 'dist/cli/index.js');
    const ready = join(release, '.fork-ready');
    if (
      !existsSync(ready) ||
      !existsSync(cli) ||
      !existsSync(join(release, 'dist/client/index.html'))
    ) {
      rmSync(release, { recursive: true, force: true });
      mkdirSync(dirname(release), { recursive: true });
      run('git', ['clone', '--no-checkout', '--no-hardlinks', mirror, release], cache);
      run('git', ['-c', 'advice.detachedHead=false', 'checkout', '--detach', commit], release);
      console.error(`[difit fork] Building ${commit}`);
      run(
        'pnpm',
        ['install', '--frozen-lockfile', '--ignore-scripts', '--ignore-workspace', '--prod=false'],
        release,
      );
      run('pnpm', ['run', 'build'], release);
      if (!existsSync(cli) || !existsSync(join(release, 'dist/client/index.html'))) {
        throw new Error('Fork build did not produce the CLI and web UI.');
      }
      writeFileSync(ready, commit + '\n');
    }
    console.error(`[difit fork] ${commit}`);
    return { commit, cli };
  } finally {
    unlock();
  }
}

async function main() {
  if (Number(process.versions.node.split('.')[0]) < 24)
    throw new Error('The fork launcher requires Node.js 24 or newer.');
  const prepared = await prepareFork();
  if (process.argv[2] === '--fork-sync') {
    console.log(JSON.stringify(prepared));
    return;
  }
  // Preserve project cwd, stdin, signals and exit behavior. Background children
  // restart this exact immutable CLI build rather than rerunning the bootstrap.
  process.argv = [process.execPath, prepared.cli, ...process.argv.slice(2)];
  await import(pathToFileURL(prepared.cli).href);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`[difit fork] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  });
}
