// Runs the backend and the Expo app in one terminal. Expo keeps the keyboard, so its QR code and shortcuts still work.
import { spawn, spawnSync } from 'node:child_process';

const run = (folder, script, stdin) =>
  spawn(process.execPath, ['--run', script], { cwd: new URL(`${folder}/`, import.meta.url), stdio: [stdin, 'inherit', 'inherit'] });

const backend = run('backend', 'dev', 'ignore');
const app = run('frontend', 'start', 'inherit');

process.on('SIGINT', () => {}); // Ctrl+C reaches Expo too; wait for it to close, then stop the backend below
app.on('exit', (code) => {
  // Windows leaves the watcher's own server running unless the whole tree is stopped.
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', backend.pid, '/t', '/f']);
  else backend.kill();
  process.exitCode = code ?? 0;
});
