import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db';
import { seedDatabase } from './seedData';

const run = async () => {
  await connectDB();
  await seedDatabase(true);
  await disconnectDB();
  process.exit(0);
};

run().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
