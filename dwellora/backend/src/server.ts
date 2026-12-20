import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { seedDatabase } from './seed/seedAll';

async function startServer() {
  try {
    await connectDB();
    await seedDatabase();

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`\n==================================================`);
      console.log(`  DWELLORA API Server running on http://localhost:${env.port}`);
      console.log(`  Tagline: Your Space. Our Responsibility.`);
      console.log(`  Environment: ${env.nodeEnv}`);
      console.log(`==================================================\n`);
    });
  } catch (err) {
    console.error('[Server] Startup failed:', err);
    process.exit(1);
  }
}

startServer();
