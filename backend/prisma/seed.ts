import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env['DIRECT_URL'] ?? process.env['DATABASE_URL'];
const seedPassword = process.env['SEED_PASSWORD'];

if (!connectionString || !seedPassword) {
  throw new Error('DIRECT_URL (or DATABASE_URL) and SEED_PASSWORD are required to seed');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString, ssl: { rejectUnauthorized: false } }),
});

const cortes = [
  { nombre: 'Pulpa', precioKg: 60 },
  { nombre: 'Costilla', precioKg: 45 },
  { nombre: 'Chuleta', precioKg: 50 },
  { nombre: 'Paletilla', precioKg: 52 },
];

const parametros = [
  { clave: 'ventana_conciliacion_min', valor: '10' },
  { clave: 'periodo_merma_dias', valor: '7' },
];

async function main() {
  const passwordHash = await bcrypt.hash(seedPassword!, 10);

  await prisma.usuario.upsert({
    where: { username: 'propietario' },
    update: {},
    create: { nombre: 'Propietario', username: 'propietario', passwordHash, rol: 'PROPIETARIO' },
  });
  await prisma.usuario.upsert({
    where: { username: 'cajero' },
    update: {},
    create: { nombre: 'Cajero', username: 'cajero', passwordHash, rol: 'CAJERO' },
  });

  for (const corte of cortes) {
    await prisma.corte.upsert({
      where: { nombre: corte.nombre },
      update: {},
      create: { ...corte, vidaUtilDias: 3 },
    });
  }

  for (const parametro of parametros) {
    await prisma.parametro.upsert({
      where: { clave: parametro.clave },
      update: {},
      create: parametro,
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
