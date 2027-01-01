import { Router, type CookieOptions } from 'express';
import { z } from 'zod';
import { COOKIE_NAME, requireAuth } from './auth.middleware.js';
import { TOKEN_TTL_SECONDS, type AuthService } from './auth.service.js';

const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export function createAuthRouter(auth: AuthService, secureCookies: boolean) {
  const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'lax',
    path: '/',
  };

  const router = Router();

  router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Username and password are required' });
      return;
    }

    const session = await auth.login(parsed.data.username, parsed.data.password);
    if (!session) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    res.cookie(COOKIE_NAME, session.token, { ...cookieOptions, maxAge: TOKEN_TTL_SECONDS * 1000 });
    res.json({ user: session.user });
  });

  router.post('/logout', (req, res) => {
    res.clearCookie(COOKIE_NAME, cookieOptions);
    res.status(204).end();
  });

  router.get('/me', requireAuth(auth), (req, res) => {
    res.json({ user: req.user });
  });

  return router;
}
