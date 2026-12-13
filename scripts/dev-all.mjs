import { spawn } from 'node:child_process';
import { StringDecoder } from 'node:string_decoder';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';
const children = [];
let shuttingDown = false;

function killTree(child) {
  if (!child || child.pid == null) {
    return;
  }
  if (isWin) {
    const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    killer.on('error', () => {
      try {
        if (child.exitCode === null && child.signalCode === null) {
          child.kill('SIGTERM');
        }
      } catch {
        // Already exited
      }
    });
  } else {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      try {
        if (child.exitCode === null && child.signalCode === null) {
          child.kill('SIGTERM');
        }
      } catch {
        // Already exited
      }
    }
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  process.exitCode = exitCode;
  for (const child of children) {
    killTree(child);
  }
}

function attachLineLogger(stream, label, logFn) {
  if (!stream) return;
  const decoder = new StringDecoder('utf8');
  let buffer = '';

  stream.on('data', (chunk) => {
    buffer += decoder.write(chunk);
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.length > 0) logFn(`[${label}] ${line}`);
    }
  });

  stream.on('end', () => {
    buffer += decoder.end();
    if (buffer.length > 0) {
      for (const line of buffer.split(/\r?\n/)) {
        if (line.length > 0) logFn(`[${label}] ${line}`);
      }
      buffer = '';
    }
  });
}

function launch(label, args) {
  const child = spawn(npmCmd, args, {
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: isWin,
    detached: !isWin
  });

  children.push(child);

  child.on('error', (err) => {
    console.error(`[${label}] Failed to start: ${err.message}`);
    shutdown(1);
  });

  child.on('exit', (code, signal) => {
    if (!shuttingDown) {
      console.error(
        `[${label}] Exited unexpectedly (${signal ? `signal ${signal}` : `code ${code ?? 1}`}). Stopping all dev processes.`
      );
      shutdown(code && code !== 0 ? code : 1);
    }
  });

  attachLineLogger(child.stdout, label, console.log);
  attachLineLogger(child.stderr, label, console.error);

  return child;
}

launch('WEB :5173', ['run', 'dev']);
launch('API :5000', ['--prefix', 'server', 'run', 'dev']);

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
