import cookieParser from 'cookie-parser';
import express from 'express';
import { createAuthRouter } from './auth/auth.routes.js';
import { createAuthService, type UsuarioRepository } from './auth/auth.service.js';

export interface AppDeps {
  usuarios: UsuarioRepository;
  jwtSecret: string;
  secureCookies: boolean;
}

export function createApp({ usuarios, jwtSecret, secureCookies }: AppDeps) {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  const auth = createAuthService(usuarios, jwtSecret);
  app.use('/api/auth', createAuthRouter(auth, secureCookies));

  return app;
}
