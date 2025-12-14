/*
  Warnings:

  - You are about to drop the `analises` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `messages` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `segurados` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sessions` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "analises";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "messages";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "segurados";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "sessions";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefone" TEXT,
    "tipoProdutor" TEXT NOT NULL DEFAULT 'PF',
    "xpTotal" INTEGER NOT NULL DEFAULT 0,
    "nivel" INTEGER NOT NULL DEFAULT 1,
    "tituloAtual" TEXT NOT NULL DEFAULT 'Iniciante',
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    "ultimoAcessoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "sessoes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "checkpointAtual" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "iniciadaEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finalizadaEm" DATETIME,
    "ultimaAtividadeEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "sessoes_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "mensagens" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessaoId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "conteudo" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tokensUsados" INTEGER NOT NULL DEFAULT 0,
    "checkpointId" TEXT,
    CONSTRAINT "mensagens_sessaoId_fkey" FOREIGN KEY ("sessaoId") REFERENCES "sessoes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "trilhas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "icone" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "obrigatoria" BOOLEAN NOT NULL DEFAULT true,
    "trilhaPreRequisitoId" TEXT,
    "xpMinimo" INTEGER NOT NULL DEFAULT 0,
    "xpTotal" INTEGER NOT NULL DEFAULT 0,
    "criadaEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "trilhas_trilhaPreRequisitoId_fkey" FOREIGN KEY ("trilhaPreRequisitoId") REFERENCES "trilhas" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "checkpoints" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trilhaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "xpRecompensa" INTEGER NOT NULL DEFAULT 10,
    "configJson" TEXT NOT NULL,
    "checkpointPreRequisitoId" TEXT,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "checkpoints_trilhaId_fkey" FOREIGN KEY ("trilhaId") REFERENCES "trilhas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "checkpoints_checkpointPreRequisitoId_fkey" FOREIGN KEY ("checkpointPreRequisitoId") REFERENCES "checkpoints" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "progressos_trilhas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "trilhaId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'bloqueado',
    "xpGanho" INTEGER NOT NULL DEFAULT 0,
    "checkpointsCompletos" INTEGER NOT NULL DEFAULT 0,
    "checkpointsTotal" INTEGER NOT NULL DEFAULT 0,
    "percentualCompleto" REAL NOT NULL DEFAULT 0,
    "desbloqueadoEm" DATETIME,
    "iniciadoEm" DATETIME,
    "concluidoEm" DATETIME,
    CONSTRAINT "progressos_trilhas_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "progressos_trilhas_trilhaId_fkey" FOREIGN KEY ("trilhaId") REFERENCES "trilhas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "progressos_checkpoints" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "checkpointId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'bloqueado',
    "tentativas" INTEGER NOT NULL DEFAULT 0,
    "xpGanho" INTEGER NOT NULL DEFAULT 0,
    "dadosColetadosJson" TEXT,
    "desbloqueadoEm" DATETIME,
    "iniciadoEm" DATETIME,
    "concluidoEm" DATETIME,
    CONSTRAINT "progressos_checkpoints_checkpointId_fkey" FOREIGN KEY ("checkpointId") REFERENCES "checkpoints" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "conquistas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "icone" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "raridade" TEXT NOT NULL,
    "condicoesJson" TEXT NOT NULL,
    "xpBonus" INTEGER NOT NULL DEFAULT 0,
    "criadaEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "conquistas_usuarios" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "conquistaId" TEXT NOT NULL,
    "desbloqueadaEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vista" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "conquistas_usuarios_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "conquistas_usuarios_conquistaId_fkey" FOREIGN KEY ("conquistaId") REFERENCES "conquistas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "historico_xp" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "fonte" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "checkpointId" TEXT,
    "conquistaId" TEXT,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "historico_xp_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tipos_documentos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "obrigatorio" BOOLEAN NOT NULL DEFAULT true,
    "programasJson" TEXT NOT NULL,
    "regrasValidacaoJson" TEXT
);

-- CreateTable
CREATE TABLE "documentos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "tipoDocumentoId" TEXT NOT NULL,
    "numero" TEXT,
    "orgaoEmissor" TEXT,
    "dataEmissao" DATETIME,
    "dataValidade" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'pendente',
    "observacoes" TEXT,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "documentos_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "documentos_tipoDocumentoId_fkey" FOREIGN KEY ("tipoDocumentoId") REFERENCES "tipos_documentos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "propriedades" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "areaTotal" REAL NOT NULL,
    "numeroModulosFiscais" REAL NOT NULL DEFAULT 0,
    "municipio" TEXT NOT NULL,
    "uf" TEXT NOT NULL,
    "latitude" REAL,
    "longitude" REAL,
    "possuiCCIR" BOOLEAN NOT NULL DEFAULT false,
    "numeroCCIR" TEXT,
    "possuiCAR" BOOLEAN NOT NULL DEFAULT false,
    "numeroCAR" TEXT,
    "criadaEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadaEm" DATETIME NOT NULL,
    CONSTRAINT "propriedades_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "validacoes_checkpoints" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "checkpointId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "scoreConformidade" INTEGER NOT NULL DEFAULT 0,
    "analiseJson" TEXT NOT NULL,
    "promptUsado" TEXT,
    "respostaIAJson" TEXT,
    "validadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "validacoes_checkpoints_checkpointId_fkey" FOREIGN KEY ("checkpointId") REFERENCES "checkpoints" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "programas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sigla" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "requisitosJson" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "eligibilidades_programas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "programaId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "scoreConformidade" INTEGER NOT NULL DEFAULT 0,
    "motivosJson" TEXT,
    "analisadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "eligibilidades_programas_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "eligibilidades_programas_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "programas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_cpf_key" ON "usuarios"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "progressos_trilhas_usuarioId_trilhaId_key" ON "progressos_trilhas"("usuarioId", "trilhaId");

-- CreateIndex
CREATE INDEX "progressos_checkpoints_usuarioId_idx" ON "progressos_checkpoints"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "progressos_checkpoints_usuarioId_checkpointId_key" ON "progressos_checkpoints"("usuarioId", "checkpointId");

-- CreateIndex
CREATE UNIQUE INDEX "conquistas_usuarios_usuarioId_conquistaId_key" ON "conquistas_usuarios"("usuarioId", "conquistaId");

-- CreateIndex
CREATE INDEX "historico_xp_usuarioId_criadoEm_idx" ON "historico_xp"("usuarioId", "criadoEm");

-- CreateIndex
CREATE INDEX "documentos_usuarioId_idx" ON "documentos"("usuarioId");

-- CreateIndex
CREATE INDEX "validacoes_checkpoints_usuarioId_idx" ON "validacoes_checkpoints"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "eligibilidades_programas_usuarioId_programaId_key" ON "eligibilidades_programas"("usuarioId", "programaId");
