import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Rol } from '../generated/prisma/enums.js';

export interface UsuarioAuth {
  id: number;
  nombre: string;
  username: string;
  passwordHash: string;
  rol: Rol;
  activo: boolean;
}

export interface UsuarioRepository {
  findByUsername(username: string): Promise<UsuarioAuth | null>;
  findById(id: number): Promise<UsuarioAuth | null>;
}

export interface SessionUser {
  id: number;
  nombre: string;
  username: string;
  rol: Rol;
}

export const TOKEN_TTL_SECONDS = 8 * 60 * 60;

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10);

function toSessionUser(u: UsuarioAuth): SessionUser {
  return { id: u.id, nombre: u.nombre, username: u.username, rol: u.rol };
}

export function createAuthService(usuarios: UsuarioRepository, jwtSecret: string) {
  return {
    async login(username: string, password: string) {
      const usuario = await usuarios.findByUsername(username);
      const valid = await bcrypt.compare(password, usuario?.passwordHash ?? DUMMY_HASH);
      if (!usuario || !usuario.activo || !valid) return null;

      const token = jwt.sign({ rol: usuario.rol }, jwtSecret, {
        subject: String(usuario.id),
        expiresIn: TOKEN_TTL_SECONDS,
      });
      return { token, user: toSessionUser(usuario) };
    },

    async authenticate(token: string): Promise<SessionUser | null> {
      try {
        const payload = jwt.verify(token, jwtSecret);
        if (typeof payload === 'string' || !payload.sub) return null;
        const usuario = await usuarios.findById(Number(payload.sub));
        if (!usuario || !usuario.activo) return null;
        return toSessionUser(usuario);
      } catch {
        return null;
      }
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
