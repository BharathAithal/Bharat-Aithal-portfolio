import { spawn } from 'node:child_process';

const services = [
  { name: 'backend', cmd: 'npm', args: ['run', 'dev:backend'], color: '\x1b[36m' },
  { name: 'main-frontend', cmd: 'npm', args: ['run', 'dev:main'], color: '\x1b[32m' },
  { name: 'admin-frontend', cmd: 'npm', args: ['run', 'dev:admin'], color: '\x1b[35m' },
];

const reset = '\x1b[0m';
const children = [];

for (const svc of services) {
  const child = spawn(svc.cmd, svc.args, {
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
    env: process.env,
  });

  child.stdout?.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.trim()) {
        console.log(`${svc.color}[${svc.name}]${reset} ${line}`);
      }
    }
  });

  child.stderr?.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.trim()) {
        console.error(`${svc.color}[${svc.name}]${reset} ${line}`);
      }
    }
  });

  child.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`${svc.color}[${svc.name}]${reset} exited with code ${code}`);
    }
  });

  children.push(child);
}

const shutdown = () => {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
