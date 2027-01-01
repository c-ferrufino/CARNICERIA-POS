import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { TEST_SECRET, buildUsuarios, inMemoryRepository } from './testing.js';

describe('GET /health', () => {
  it('responds with status ok', async () => {
    const app = createApp({
      usuarios: inMemoryRepository(buildUsuarios()),
      jwtSecret: TEST_SECRET,
      secureCookies: false,
    });
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
