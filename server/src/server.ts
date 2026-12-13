import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

const server = app.listen(env.PORT, () => {
  console.log(`Mission Gastrocare API server running on http://localhost:${env.PORT}/api/v1`);
});

let isShuttingDown = false;

async function shutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`\nReceived ${signal}, shutting down gracefully...`);

  const forceTimer = setTimeout(() => {
    console.error('Shutdown drain timed out after 10s; forcing exit.');
    void prisma.$disconnect().catch(() => undefined);
    process.exit(1);
  }, 10_000);
  forceTimer.unref();

  server.close(async () => {
    let disconnectFailed = false;
    try {
      await prisma.$disconnect();
    } catch (err) {
      disconnectFailed = true;
      console.error('Failed to disconnect Prisma cleanly:', err);
    } finally {
      clearTimeout(forceTimer);
    }
    process.exit(disconnectFailed ? 1 : 0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
