/*
  Warnings:

  - You are about to drop the column `arbitroId` on the `Designacion` table. All the data in the column will be lost.
  - Added the required column `montoArbitro` to the `Campeonato` table without a default value. This is not possible if the table is not empty.
  - Added the required column `montoMesa` to the `Campeonato` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tipo` to the `Designacion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `usuarioId` to the `Designacion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `valorAplicado` to the `Designacion` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Campeonato" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "montoArbitro" INTEGER NOT NULL,
    "montoMesa" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL
);
INSERT INTO "new_Campeonato" ("activo", "actualizadoEn", "creadoEn", "descripcion", "id", "nombre") SELECT "activo", "actualizadoEn", "creadoEn", "descripcion", "id", "nombre" FROM "Campeonato";
DROP TABLE "Campeonato";
ALTER TABLE "new_Campeonato" RENAME TO "Campeonato";
CREATE TABLE "new_Designacion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "partidoId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "valorAplicado" INTEGER NOT NULL,
    "observacion" TEXT,
    "designadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Designacion_partidoId_fkey" FOREIGN KEY ("partidoId") REFERENCES "Partido" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Designacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Designacion" ("designadoEn", "id", "observacion", "partidoId") SELECT "designadoEn", "id", "observacion", "partidoId" FROM "Designacion";
DROP TABLE "Designacion";
ALTER TABLE "new_Designacion" RENAME TO "Designacion";
CREATE UNIQUE INDEX "Designacion_partidoId_usuarioId_tipo_key" ON "Designacion"("partidoId", "usuarioId", "tipo");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
