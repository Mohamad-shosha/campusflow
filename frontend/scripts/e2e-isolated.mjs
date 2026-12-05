#!/usr/bin/env node
/**
 * Runs the Playwright suite against a throwaway copy of the stack (docker-compose.e2e.yml):
 * its own containers, network and empty database, deleted when the run ends. The tests create
 * users, bookings and payments, so they must never run against the development database.
 *
 *   npm run e2e                         # whole suite
 *   npm run e2e -- e2e/campus.spec.ts   # arguments go to `playwright test`
 *   npm run e2e -- --keep               # leave the stack up afterwards (for debugging)
 *
 * CI starts its own disposable stack and runs `npm run e2e:stack` against it instead.
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const port = process.env.E2E_PORT ?? '8090';
const keep = process.argv.includes('--keep');
const playwrightArgs = process.argv.slice(2).filter(a => a !== '--keep');

const compose = [
  'compose',
  '-p',
  'fbsu-e2e',
  // The committed defaults, not the developer's own .env.
  '--env-file',
  path.join(root, '.env.example'),
  '-f',
  path.join(root, 'docker-compose.yml'),
  '-f',
  path.join(root, 'docker-compose.e2e.yml'),
];

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, {
    stdio: 'inherit',
    cwd: root,
    shell: process.platform === 'win32',
    ...options,
  });
  return result.status ?? 1;
}

function tearDown() {
  if (keep) {
    console.log(`\nStack left running on http://localhost:${port} (--keep). Remove it with:`);
    console.log(`  docker ${compose.join(' ')} down -v`);
    return;
  }
  console.log('\nRemoving the e2e stack and its database...');
  run('docker', [...compose, 'down', '-v', '--remove-orphans']);
}

process.on('SIGINT', () => {
  tearDown();
  process.exit(130);
});

const env = { ...process.env, E2E_PORT: port };
console.log('Starting an isolated stack for the e2e suite (fresh database)...');
if (run('docker', [...compose, 'up', '-d', '--build', '--wait'], { env }) !== 0) {
  console.error('The e2e stack did not start.');
  tearDown();
  process.exit(1);
}

const status = run('npx', ['playwright', 'test', ...playwrightArgs], {
  cwd: path.join(root, 'frontend'),
  env: { ...env, E2E_BASE_URL: `http://localhost:${port}` },
});
tearDown();
process.exit(status);
