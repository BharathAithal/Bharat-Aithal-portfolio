import { seedPortfolioData } from '../db/ensureTables';
import { isDatabaseConfigured, getPool } from '../db';

async function main() {
  if (!isDatabaseConfigured()) {
    console.error('Error: DATABASE_URL is not set or still contains placeholder credentials.');
    console.error('Please configure DATABASE_URL in backend/.env or root .env with your Neon DB URL.');
    process.exit(1);
  }

  const force = process.argv.includes('--force');
  console.log(`[seed] Connecting to PostgreSQL (force=${force})...`);

  const result = await seedPortfolioData(force);
  if (result.seeded) {
    console.log('[seed] Successfully seeded database:', result.counts);
  } else {
    console.log('[seed] Database already contains portfolio data. Pass --force to overwrite.');
  }

  const pool = getPool();
  if (pool) {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
