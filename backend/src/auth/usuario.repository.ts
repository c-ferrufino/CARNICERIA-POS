import type { PrismaClient } from '../generated/prisma/client.js';
import type { UsuarioRepository } from './auth.service.js';

export function createUsuarioRepository(prisma: PrismaClient): UsuarioRepository {
  return {
    findByUsername: (username) => prisma.usuario.findUnique({ where: { username } }),
    findById: (id) => prisma.usuario.findUnique({ where: { id } }),
  };
}
