import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app';
import { prisma } from '../src/config/prisma';

describe('Mission Gastrocare API - Phase 2 Core Checks', () => {
  let server: http.Server | undefined;
  let baseUrl = '';

  before(async () => {
    await new Promise<void>((resolve, reject) => {
      const s = app.listen(0);
      s.once('error', reject);
      s.once('listening', () => {
        server = s;
        const address = s.address();
        if (!address || typeof address === 'string') {
          reject(new Error('Failed to bind ephemeral port'));
          return;
        }
        baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
    }
    await prisma.$disconnect().catch(() => undefined);
  });

  it('GET /health returns 200 with standard envelope', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = (await res.json()) as {
      success: boolean;
      data: { service: string; database: string };
    };

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.service, 'gastrocare-api');
  });

  it('GET /unknown-route returns 404 NOT_FOUND', async () => {
    const res = await fetch(`${baseUrl}/does-not-exist`);
    const body = (await res.json()) as { success: boolean; error: { code: string } };

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'NOT_FOUND');
  });

  it('POST /auth/login rejects malformed JSON with 400 INVALID_JSON', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email":'
    });
    const body = (await res.json()) as { success: boolean; error: { code: string } };

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'INVALID_JSON');
  });

  it('GET /appointments/available-slots rejects impossible calendar date 2027-02-30', async () => {
    const res = await fetch(
      `${baseUrl}/appointments/available-slots?doctorId=00000000-0000-4000-8000-000000000001&date=2027-02-30`
    );
    const body = (await res.json()) as { success: boolean; error: { code: string } };

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  it('GET /admin/appointments without auth cookie returns 401 UNAUTHORIZED', async () => {
    const res = await fetch(`${baseUrl}/admin/appointments`);
    const body = (await res.json()) as { success: boolean; error: { code: string } };

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'UNAUTHORIZED');
  });

  it('POST /auth/logout enforces CSRF origin check when session cookie is present', async () => {
    const allowedRes = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: 'mgc_jwt=dummy-cookie-value',
        Origin: 'http://localhost:5173'
      }
    });
    const allowedBody = (await allowedRes.json()) as { success: boolean };
    assert.equal(allowedRes.status, 200);
    assert.equal(allowedBody.success, true);

    const blockedRes = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: 'mgc_jwt=dummy-cookie-value',
        Origin: 'https://untrusted.example.com'
      }
    });
    const blockedBody = (await blockedRes.json()) as { success: boolean; error: { code: string } };
    assert.equal(blockedRes.status, 403);
    assert.equal(blockedBody.success, false);
    assert.equal(blockedBody.error.code, 'FORBIDDEN');
  });

  it('GET /admin/leaves without auth cookie returns 401 UNAUTHORIZED', async () => {
    const res = await fetch(`${baseUrl}/admin/leaves`);
    const body = (await res.json()) as { success: boolean; error: { code: string } };

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'UNAUTHORIZED');
  });

  it('GET /admin/careers/openings without auth cookie returns 401 UNAUTHORIZED', async () => {
    const res = await fetch(`${baseUrl}/admin/careers/openings`);
    const body = (await res.json()) as { success: boolean; error: { code: string } };

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'UNAUTHORIZED');
  });

  it('GET /admin/doctors without auth cookie returns 401 UNAUTHORIZED', async () => {
    const res = await fetch(`${baseUrl}/admin/doctors`);
    const body = (await res.json()) as { success: boolean; error: { code: string } };

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'UNAUTHORIZED');
  });

  it('GET /admin/users without auth cookie returns 401 UNAUTHORIZED', async () => {
    const res = await fetch(`${baseUrl}/admin/users`);
    const body = (await res.json()) as { success: boolean; error: { code: string } };

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'UNAUTHORIZED');
  });
});
