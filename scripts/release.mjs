import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdirSync, openSync, readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { auditPerformance } from './performance.mjs';

process.env.WRANGLER_SEND_METRICS = 'false';
process.env.ASTRO_TELEMETRY_DISABLED = '1';
const wrangler = 'node_modules/wrangler/bin/wrangler.js';
const reportDir = '.release/reports';
mkdirSync(reportDir, {recursive:true});

function run(...args) {
  console.log('>', args.join(' '));
  const result = spawnSync(args[0] === process.env.npm_execpath ? args.shift() : process.execPath, args, {stdio:'inherit'});
  if (result.status !== 0) throw result.error ?? Error('Failed: ' + args.join(' '));
}

async function availablePort() {
  const socket = createServer();
  return new Promise((resolve,reject) => {
    socket.once('error',reject);
    socket.listen(0, '127.0.0.1', () => {
      const {port} = socket.address();
      socket.close(() => resolve(String(port)));
    });
  });
}

for (const task of ['check', 'typecheck', 'check:prod', 'build', 'check:dist']) {
  run(process.env.npm_execpath, 'run', task);
}
run(wrangler, 'deploy', '--dry-run', '--outdir', '.release/dry-run');
const port = await availablePort();
const base = 'http://127.0.0.1:' + port;
const log = openSync(reportDir + '/wrangler.log','w');
const server = spawn(process.execPath, [wrangler, 'dev', '--local', '--port', port,
  '--ip', '127.0.0.1', '--inspector-port', await availablePort()], {stdio:['ignore',log,log]});
try {
  const expected = readFileSync('dist/index.html','utf8');
  let ready = false;
  for (let i=0; i<60 && server.exitCode === null; i++) {
    const response = await fetch(base + '/', {signal:AbortSignal.timeout(2000)}).catch(() => null);
    if (response?.ok && await response.text() === expected) {
      ready = true;
      break;
    }
    await wait(500);
  }
  if (!ready) throw Error('Wrangler failed readiness check. See .release/reports/wrangler.log');
  process.env.BASE_URL = base;
  const test = ['node_modules/@playwright/test/cli.js', 'test', '--trace=retain-on-failure',
    '--timeout=90000', '--retries=0', '--reporter=line'];
  run(...test, '--workers=1', '--grep', 'Live Three');
  run(...test, '--workers=2', '--grep-invert', 'Live Three');
  auditPerformance(base);
} finally {
  server.kill('SIGTERM');
}
