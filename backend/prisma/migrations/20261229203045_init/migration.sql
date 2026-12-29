-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('CAJERO', 'PROPIETARIO');

-- CreateEnum
CREATE TYPE "EstadoLote" AS ENUM ('ABIERTO', 'CERRADO');

-- CreateEnum
CREATE TYPE "MedioPago" AS ENUM ('EFECTIVO', 'QR');

-- CreateEnum
CREATE TYPE "EstadoConciliacion" AS ENUM ('CONCILIADA', 'SIN_MOVIMIENTO', 'DESCARTADO', 'EN_REVISION');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" "Rol" NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Corte" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "precioKg" DECIMAL(10,2) NOT NULL,
    "vidaUtilDias" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Corte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lote" (
    "id" SERIAL NOT NULL,
    "pesoCompraKg" DECIMAL(10,3) NOT NULL,
    "fechaIngreso" TIMESTAMP(3) NOT NULL,
    "estado" "EstadoLote" NOT NULL DEFAULT 'ABIERTO',
    "cerradoEn" TIMESTAMP(3),
    "creadoPorId" INTEGER NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Lote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Venta" (
    "id" SERIAL NOT NULL,
    "fechaHora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "montoCalculado" DECIMAL(10,2) NOT NULL,
    "montoCobrado" DECIMAL(10,2) NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Venta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DetalleVenta" (
    "id" SERIAL NOT NULL,
    "ventaId" INTEGER NOT NULL,
    "corteId" INTEGER NOT NULL,
    "cantidadKg" DECIMAL(10,3) NOT NULL,
    "precioKg" DECIMAL(10,2) NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "DetalleVenta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pago" (
    "id" SERIAL NOT NULL,
    "ventaId" INTEGER NOT NULL,
    "medio" "MedioPago" NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "Pago_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MovimientoImportado" (
    "id" SERIAL NOT NULL,
    "idOperacion" TEXT NOT NULL,
    "fechaHora" TIMESTAMP(3) NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "importadoPorId" INTEGER NOT NULL,
    "importadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MovimientoImportado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conciliacion" (
    "id" SERIAL NOT NULL,
    "estado" "EstadoConciliacion" NOT NULL,
    "pagoId" INTEGER,
    "movimientoId" INTEGER,
    "creadaPorId" INTEGER NOT NULL,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resueltaPorId" INTEGER,
    "resueltaEn" TIMESTAMP(3),

    CONSTRAINT "Conciliacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CierreCaja" (
    "id" SERIAL NOT NULL,
    "fecha" DATE NOT NULL,
    "medio" "MedioPago" NOT NULL,
    "montoVentas" DECIMAL(10,2) NOT NULL,
    "montoReferencia" DECIMAL(10,2) NOT NULL,
    "diferencia" DECIMAL(10,2) NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CierreCaja_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Parametro" (
    "id" SERIAL NOT NULL,
    "clave" TEXT NOT NULL,
    "valor" TEXT NOT NULL,

    CONSTRAINT "Parametro_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_username_key" ON "Usuario"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Corte_nombre_key" ON "Corte"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Pago_ventaId_medio_key" ON "Pago"("ventaId", "medio");

-- CreateIndex
CREATE UNIQUE INDEX "MovimientoImportado_idOperacion_key" ON "MovimientoImportado"("idOperacion");

-- CreateIndex
CREATE UNIQUE INDEX "Conciliacion_pagoId_key" ON "Conciliacion"("pagoId");

-- CreateIndex
CREATE UNIQUE INDEX "Conciliacion_movimientoId_key" ON "Conciliacion"("movimientoId");

-- CreateIndex
CREATE UNIQUE INDEX "CierreCaja_fecha_medio_key" ON "CierreCaja"("fecha", "medio");

-- CreateIndex
CREATE UNIQUE INDEX "Parametro_clave_key" ON "Parametro"("clave");

-- AddForeignKey
ALTER TABLE "Lote" ADD CONSTRAINT "Lote_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Venta" ADD CONSTRAINT "Venta_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetalleVenta" ADD CONSTRAINT "DetalleVenta_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "Venta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetalleVenta" ADD CONSTRAINT "DetalleVenta_corteId_fkey" FOREIGN KEY ("corteId") REFERENCES "Corte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "Venta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoImportado" ADD CONSTRAINT "MovimientoImportado_importadoPorId_fkey" FOREIGN KEY ("importadoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conciliacion" ADD CONSTRAINT "Conciliacion_pagoId_fkey" FOREIGN KEY ("pagoId") REFERENCES "Pago"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conciliacion" ADD CONSTRAINT "Conciliacion_movimientoId_fkey" FOREIGN KEY ("movimientoId") REFERENCES "MovimientoImportado"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conciliacion" ADD CONSTRAINT "Conciliacion_creadaPorId_fkey" FOREIGN KEY ("creadaPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conciliacion" ADD CONSTRAINT "Conciliacion_resueltaPorId_fkey" FOREIGN KEY ("resueltaPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CierreCaja" ADD CONSTRAINT "CierreCaja_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Lote" ADD CONSTRAINT "Lote_pesoCompraKg_positivo" CHECK ("pesoCompraKg" > 0);
ALTER TABLE "Corte" ADD CONSTRAINT "Corte_precioKg_positivo" CHECK ("precioKg" > 0);
ALTER TABLE "Corte" ADD CONSTRAINT "Corte_vidaUtilDias_positivo" CHECK ("vidaUtilDias" > 0);
ALTER TABLE "DetalleVenta" ADD CONSTRAINT "DetalleVenta_cantidadKg_positiva" CHECK ("cantidadKg" > 0);
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_monto_positivo" CHECK ("monto" > 0);

ALTER TABLE "Conciliacion" ADD CONSTRAINT "Conciliacion_estado_coherente" CHECK (
  ("estado" = 'CONCILIADA' AND "pagoId" IS NOT NULL AND "movimientoId" IS NOT NULL)
  OR ("estado" = 'SIN_MOVIMIENTO' AND "pagoId" IS NOT NULL AND "movimientoId" IS NULL)
  OR ("estado" = 'DESCARTADO' AND "pagoId" IS NULL AND "movimientoId" IS NOT NULL)
  OR ("estado" = 'EN_REVISION' AND ("pagoId" IS NOT NULL OR "movimientoId" IS NOT NULL))
);
