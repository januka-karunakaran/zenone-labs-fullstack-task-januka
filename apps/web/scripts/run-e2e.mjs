import { spawn } from 'node:child_process';
import net from 'node:net';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB_DIR = resolve(__dirname, '..');
const ROOT_DIR = resolve(WEB_DIR, '../..');

const API_PORT = 4002;
const WEB_PORT = 3002;
const API_ORIGIN = `http://127.0.0.1:${API_PORT}`;
const WEB_ORIGIN = `http://127.0.0.1:${WEB_PORT}`;
const TEST_DB =
  process.env.TEST_DATABASE_URL ||
  'postgresql://taskflow:taskflow_dev_password@localhost:5432/taskflow_test';

function assertPortFree(port) {
  return new Promise((resolvePort, rejectPort) => {
    const server = net.createServer();
    server.once('error', (err) => {
      rejectPort(
        new Error(`Port ${port} is already in use (${err.message}).`),
      );
    });
    server.once('listening', () => {
      server.close(() => resolvePort());
    });
    server.listen(port, '127.0.0.1');
  });
}

async function waitForReady(url, label, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`${label} did not become ready at ${url} within ${timeoutMs}ms`);
}

async function main() {
  await assertPortFree(API_PORT);
  await assertPortFree(WEB_PORT);

  const apiEnv = {
    ...process.env,
    DATABASE_URL: TEST_DB,
    DATABASE_URL_UNPOOLED: TEST_DB,
    PORT: String(API_PORT),
    APP_ORIGIN: WEB_ORIGIN,
    CSRF_SECRET: 'e2e-secret-key-32-chars-minimum-1234',
  };

  const webEnv = {
    ...process.env,
    API_ORIGIN,
    E2E_BASE_URL: WEB_ORIGIN,
  };

  const apiProc = spawn('node', ['apps/api/dist/main.js'], {
    cwd: ROOT_DIR,
    env: apiEnv,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const nextBin = resolve(ROOT_DIR, 'node_modules/next/dist/bin/next');
  const webProc = spawn(
    'node',
    [nextBin, 'start', '-p', String(WEB_PORT), '-H', '127.0.0.1'],
    {
      cwd: WEB_DIR,
      env: webEnv,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

  const cleanup = () => {
    if (!apiProc.killed) apiProc.kill();
    if (!webProc.killed) webProc.kill();
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  try {
    await waitForReady(`${API_ORIGIN}/health`, 'NestJS API');
    await waitForReady(`${WEB_ORIGIN}/`, 'Next.js Web');

    const exitCode = await new Promise((resolveCode) => {
      const pw = spawn(
        process.platform === 'win32' ? 'npx.cmd' : 'npx',
        ['playwright', 'test', '--workers=1'],
        {
          cwd: WEB_DIR,
          env: webEnv,
          stdio: 'inherit',
        },
      );
      pw.on('exit', (code) => resolveCode(code ?? 1));
    });

    process.exitCode = exitCode;
  } finally {
    cleanup();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
