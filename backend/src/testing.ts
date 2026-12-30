import bcrypt from 'bcryptjs';
import type { UsuarioAuth, UsuarioRepository } from './auth/auth.service.js';

export const TEST_SECRET = 'test-secret';
export const TEST_PASSWORD = 'correct-password';

export function buildUsuarios(): UsuarioAuth[] {
  const passwordHash = bcrypt.hashSync(TEST_PASSWORD, 4);
  return [
    { id: 1, nombre: 'Propietario', username: 'propietario', passwordHash, rol: 'PROPIETARIO', activo: true },
    { id: 2, nombre: 'Cajero', username: 'cajero', passwordHash, rol: 'CAJERO', activo: true },
    { id: 3, nombre: 'Inactivo', username: 'inactivo', passwordHash, rol: 'CAJERO', activo: false },
  ];
}

export function inMemoryRepository(usuarios: UsuarioAuth[]): UsuarioRepository {
  return {
    findByUsername: async (username) => usuarios.find((u) => u.username === username) ?? null,
    findById: async (id) => usuarios.find((u) => u.id === id) ?? null,
  };
}
