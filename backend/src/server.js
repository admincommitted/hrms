// HRMS backend entry: node src/server.js  (demo mode: node src/server.js --demo)
// The HTTP server starts first, so the UI works while the database is down; the APIs answer 503 until it connects.
// Demo mode only listens on this computer (127.0.0.1), never on the network.
import 'dotenv/config';
import { createApp } from './app.js';
import { DEMO_MODE, getPool } from './config/db.js';
import { DEMO_PASSWORD } from './demo/mockDb.js';

const PORT = process.env.PORT || 5100;
const DB_RETRY_MS = 30000;

async function connectDb() {
  try {
    await getPool();
  } catch {
    console.warn('⚠️  DB not reachable yet — retrying in 30s. Server keeps running; APIs answer 503 meanwhile.');
    setTimeout(connectDb, DB_RETRY_MS);
  }
}

async function startServer() {
  const app = createApp();
  const host = DEMO_MODE ? '127.0.0.1' : undefined;
  app.listen(PORT, host, () => {
    if (DEMO_MODE) {
      console.log('\n🧪 DEMO MODE — no database. Sample data only, nothing is saved.');
      console.log(`🧪 Login: any username, password "${DEMO_PASSWORD}"`);
    }
    console.log(`\n🚀 HRMS Backend (separate app) running on http://localhost:${PORT}`);
    console.log(`📌 Environment: ${process.env.NODE_ENV}`);
    console.log(`📌 DB: ${process.env.DB_SERVER}/${process.env.DB_DATABASE}\n`);
  });
  if (!DEMO_MODE) connectDb();
}

startServer().catch((error) => {
  console.error('HRMS backend did not start:', error);
  process.exit(1);
});
