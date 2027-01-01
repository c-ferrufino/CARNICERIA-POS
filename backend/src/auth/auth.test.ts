import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { TEST_PASSWORD, TEST_SECRET, buildUsuarios, inMemoryRepository } from '../testing.js';
import { requireAuth, requireRole } from './auth.middleware.js';
import { createAuthService } from './auth.service.js';

function buildApp(usuarios = buildUsuarios()) {
  return createApp({
    usuarios: inMemoryRepository(usuarios),
    jwtSecret: TEST_SECRET,
    secureCookies: false,
  });
}

describe('POST /api/auth/login', () => {
  it('sets an httpOnly cookie and returns the user without the password hash', async () => {
    const res = await request(buildApp())
      .post('/api/auth/login')
      .send({ username: 'propietario', password: TEST_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: 1, nombre: 'Propietario', username: 'propietario', rol: 'PROPIETARIO' });
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    expect(res.headers['set-cookie']?.[0]).toMatch(/^token=.+HttpOnly/i);
  });

  it('rejects a wrong password', async () => {
    const res = await request(buildApp())
      .post('/api/auth/login')
      .send({ username: 'propietario', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('rejects an unknown user', async () => {
    const res = await request(buildApp())
      .post('/api/auth/login')
      .send({ username: 'nobody', password: TEST_PASSWORD });
    expect(res.status).toBe(401);
  });

  it('rejects an inactive user', async () => {
    const res = await request(buildApp())
      .post('/api/auth/login')
      .send({ username: 'inactivo', password: TEST_PASSWORD });
    expect(res.status).toBe(401);
  });

  it('rejects a body with missing fields', async () => {
    const res = await request(buildApp()).post('/api/auth/login').send({ username: '' });
    expect(res.status).toBe(400);
  });
});

describe('session', () => {
  it('GET /api/auth/me requires a session', async () => {
    const res = await request(buildApp()).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me returns the logged in user', async () => {
    const agent = request.agent(buildApp());
    await agent.post('/api/auth/login').send({ username: 'cajero', password: TEST_PASSWORD });
    const res = await agent.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe('cajero');
  });

  it('logout clears the cookie', async () => {
    const agent = request.agent(buildApp());
    await agent.post('/api/auth/login').send({ username: 'cajero', password: TEST_PASSWORD });
    const out = await agent.post('/api/auth/logout');
    expect(out.status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('a user deactivated after login loses access', async () => {
    const usuarios = buildUsuarios();
    const agent = request.agent(buildApp(usuarios));
    await agent.post('/api/auth/login').send({ username: 'cajero', password: TEST_PASSWORD });
    usuarios[1]!.activo = false;
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('rejects a token signed with another secret', async () => {
    const other = createAuthService(inMemoryRepository(buildUsuarios()), 'other-secret');
    const session = await other.login('propietario', TEST_PASSWORD);
    const res = await request(buildApp())
      .get('/api/auth/me')
      .set('Cookie', `token=${session!.token}`);
    expect(res.status).toBe(401);
  });
});

describe('requireRole', () => {
  function protectedApp() {
    const auth = createAuthService(inMemoryRepository(buildUsuarios()), TEST_SECRET);
    const app = createApp({
      usuarios: inMemoryRepository(buildUsuarios()),
      jwtSecret: TEST_SECRET,
      secureCookies: false,
    });
    const extra = express.Router();
    extra.use(requireAuth(auth));
    extra.get('/cashier-area', requireRole('CAJERO'), (req, res) => res.json({ ok: true }));
    extra.get('/owner-area', requireRole('PROPIETARIO'), (req, res) => res.json({ ok: true }));
    app.use('/test', extra);
    return app;
  }

  async function loginAs(username: string) {
    const agent = request.agent(protectedApp());
    await agent.post('/api/auth/login').send({ username, password: TEST_PASSWORD });
    return agent;
  }

  it('a cashier cannot reach owner routes', async () => {
    const agent = await loginAs('cajero');
    expect((await agent.get('/test/owner-area')).status).toBe(403);
    expect((await agent.get('/test/cashier-area')).status).toBe(200);
  });

  it('the owner reaches both owner and cashier routes', async () => {
    const agent = await loginAs('propietario');
    expect((await agent.get('/test/owner-area')).status).toBe(200);
    expect((await agent.get('/test/cashier-area')).status).toBe(200);
  });

  it('an anonymous request is rejected before the role check', async () => {
    const res = await request(protectedApp()).get('/test/owner-area');
    expect(res.status).toBe(401);
  });
});
