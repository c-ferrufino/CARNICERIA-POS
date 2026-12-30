import 'dotenv/config';
import { createApp } from './app.js';
import { createUsuarioRepository } from './auth/usuario.repository.js';
import { createPrismaClient } from './db.js';

const databaseUrl = process.env['DATABASE_URL'];
const jwtSecret = process.env['JWT_SECRET'];

if (!databaseUrl || !jwtSecret) {
  throw new Error('DATABASE_URL and JWT_SECRET are required');
}

const port = process.env['PORT'] || 3000;
const prisma = createPrismaClient(databaseUrl);

createApp({
  usuarios: createUsuarioRepository(prisma),
  jwtSecret,
  secureCookies: process.env['NODE_ENV'] === 'production',
}).listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
