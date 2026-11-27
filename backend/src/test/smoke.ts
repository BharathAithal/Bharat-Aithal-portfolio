import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../index';
import { env } from '../config/env';
import { getPool } from '../db';

async function runSmokeTests() {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind test server');
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as { ok: boolean };
    assert.equal(health.ok, true);

    // 2. Public portfolio data (from live Neon PostgreSQL)
    const portfolioRes = await fetch(`${baseUrl}/api/portfolio`);
    assert.equal(portfolioRes.status, 200);
    assert.equal(portfolioRes.headers.get('x-data-source'), 'postgres');
    const portfolio = (await portfolioRes.json()) as {
      researchAreas: unknown[];
      projects: unknown[];
      researchGroup: { members: unknown[] };
      publications: { items: unknown[]; covers: unknown[] };
      professionalActivities: unknown[];
      talksAndTraining: unknown[];
    };
    assert.equal(portfolio.researchAreas.length, 12);
    assert.equal(portfolio.projects.length, 13);
    assert.equal(portfolio.researchGroup.members.length, 90);
    assert.equal(portfolio.publications.covers.length, 14);
    assert.ok(portfolio.publications.items.length >= 320);
    assert.equal(portfolio.professionalActivities.length, 38);
    assert.equal(portfolio.talksAndTraining.length, 98);

    // 3. Reject unauthorized email
    const badEmailRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'unauthorized@example.com',
        password: env.ADMIN_PASSWORD,
      }),
    });
    assert.equal(badEmailRes.status, 403);

    // 4. Reject wrong password
    const badPassRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'info@bharathhaithal.com',
        password: 'wrong-password',
      }),
    });
    assert.equal(badPassRes.status, 401);

    // 5. Accept authorized email alias & configured password (default 123456)
    const goodLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'info.bharathhaithal.com',
        password: env.ADMIN_PASSWORD,
      }),
    });
    assert.equal(goodLoginRes.status, 200);
    const loginBody = (await goodLoginRes.json()) as {
      ok: boolean;
      token: string;
      admin: { email: string };
    };
    assert.equal(loginBody.ok, true);
    assert.equal(loginBody.admin.email, 'info@bharathhaithal.com');
    assert.ok(loginBody.token.length > 20);

    // 6. Authenticated /api/auth/me
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = (await meRes.json()) as { authenticated: boolean };
    assert.equal(meBody.authenticated, true);

    // 7. Unauthenticated admin route blocked
    const unauthAdminRes = await fetch(`${baseUrl}/api/admin/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(unauthAdminRes.status, 401);

    console.log('ALL BACKEND SMOKE TESTS PASSED!');
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
    const pool = getPool();
    if (pool) {
      await pool.end();
    }
  }
}

runSmokeTests().catch((err) => {
  console.error('SMOKE TEST FAILED:', err);
  process.exit(1);
});
