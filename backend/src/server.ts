import app from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';
import { runSeed } from './scripts/seed';

async function bootstrap() {
  await connectDatabase();
  if (env.useInMemoryDb || process.env.AUTO_SEED === 'true') {
    await runSeed();
  }
  app.listen(env.port, () => {
    console.log(`[Server] Running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Failed]', err);
  process.exit(1);
});
