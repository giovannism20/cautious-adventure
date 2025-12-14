# Schema do Banco de Dados

**Arquivo**: `/prisma/schema.prisma`

## Descrição

Esquema completo do banco de dados usando Prisma ORM com SQLite, contendo 15+ modelos para gerenciar gamificação, conformidade CONAB e interações do usuário.

## Modelos

### Usuario

Perfil principal do produtor rural.

```prisma
model Usuario {
  id                    String   @id @default(cuid())
  nome                  String
  cpf                   String   @unique
  email                 String   @unique
  telefone              String?
  tipoProdutor          String   // "PF" ou "PJ"

  // Gamificação
  xpTotal               Int      @default(0)
  nivel                 Int      @default(1)
  tituloAtual           String   @default("Iniciante")

  criadoEm              DateTime @default(now())
  atualizadoEm          DateTime @updatedAt

  // Relações
  sessoes               Sessao[]
  progressoTrilhas      ProgressoTrilha[]
  progressoCheckpoints  ProgressoCheckpoint[]
  conquistas            ConquistaUsuario[]
  historicoXP           HistoricoXP[]
  documentos            Documento[]
  eligibilidades        ElegibilidadePrograma[]
}
```

**Campos principais:**
- `cpf` e `email` são únicos
- `xpTotal`, `nivel`, `tituloAtual` gerenciam progressão
- `tipoProdutor` diferencia PF e PJ

### Trilha

Jornada de aprendizado estruturada.

```prisma
model Trilha {
  id                String @id @default(cuid())
  nome              String
  descricao         String
  icone             String  // Emoji
  ordem             Int     // Ordem de desbloqueio
  xpTotal           Int     // XP total disponível
  ativo             Boolean @default(true)
  criadoEm          DateTime @default(now())

  checkpoints       Checkpoint[]
  progressos        ProgressoTrilha[]
}
```

**Exemplo:**
```typescript
{
  id: "trilha_cadastro_sican",
  nome: "Cadastro SICAN",
  descricao: "Complete seu cadastro no Sistema CONAB",
  icone: "📋",
  ordem: 1,
  xpTotal: 150
}
```

### Checkpoint

Tarefa individual dentro de uma trilha.

```prisma
model Checkpoint {
  id                        String @id @default(cuid())
  trilhaId                  String
  trilha                    Trilha @relation(fields: [trilhaId], references: [id])

  nome                      String
  descricao                 String
  ordem                     Int
  tipo                      String  // "coleta", "validacao", "info", "quiz"
  xpRecompensa              Int
  configJson                String  // Configuração específica do tipo

  checkpointPreRequisitoId  String?
  preRequisito              Checkpoint? @relation("PreRequisitos", fields: [checkpointPreRequisitoId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  dependentes               Checkpoint[] @relation("PreRequisitos")

  criadoEm                  DateTime @default(now())

  progressos                ProgressoCheckpoint[]
  validacoes                ValidacaoCheckpoint[]
  mensagens                 Mensagem[]
}
```

**Tipos de Checkpoint:**
1. **coleta**: Coleta de dados via conversa
2. **validacao**: Validação de conformidade
3. **info**: Apenas informativo
4. **quiz**: Perguntas e respostas

**configJson** exemplo:
```json
{
  "camposNecessarios": [
    { "nome": "cpf", "tipo": "string", "descricao": "CPF do produtor" },
    { "nome": "nome", "tipo": "string", "descricao": "Nome completo" }
  ]
}
```

### ProgressoTrilha

Progresso do usuário em uma trilha.

```prisma
model ProgressoTrilha {
  id              String @id @default(cuid())
  usuarioId       String
  usuario         Usuario @relation(fields: [usuarioId], references: [id])
  trilhaId        String
  trilha          Trilha @relation(fields: [trilhaId], references: [id])

  status          String @default("bloqueado")
  // "bloqueado" | "desbloqueado" | "em_progresso" | "concluido"

  xpGanho         Int @default(0)
  iniciadoEm      DateTime?
  concluidoEm     DateTime?
  atualizadoEm    DateTime @updatedAt

  @@unique([usuarioId, trilhaId])
}
```

### ProgressoCheckpoint

Progresso do usuário em um checkpoint.

```prisma
model ProgressoCheckpoint {
  id                  String @id @default(cuid())
  usuarioId           String
  usuario             Usuario @relation(fields: [usuarioId], references: [id])
  checkpointId        String
  checkpoint          Checkpoint @relation(fields: [checkpointId], references: [id])

  status              String @default("bloqueado")
  tentativas          Int @default(0)
  xpGanho             Int @default(0)
  dadosColetadosJson  String?  // JSON com dados coletados

  desbloqueadoEm      DateTime?
  iniciadoEm          DateTime?
  concluidoEm         DateTime?
  atualizadoEm        DateTime @updatedAt

  @@unique([usuarioId, checkpointId])
}
```

### Conquista (Badge)

Achievement do sistema.

```prisma
model Conquista {
  id              String @id
  nome            String
  descricao       String
  icone           String
  categoria       String  // "progresso", "maestria", "especial"
  raridade        String  // "comum", "rara", "epica", "lendaria"
  condicoesJson   String  // JSON com condições para desbloquear
  xpBonus         Int     // XP bônus ao desbloquear

  criadaEm        DateTime @default(now())

  usuarios        ConquistaUsuario[]
}
```

**Raridades:**
- **comum**: Fácil de conseguir
- **rara**: Requer esforço moderado
- **épica**: Difícil de conseguir
- **lendária**: Muito rara, grande conquista

### ConquistaUsuario

Relação many-to-many entre usuário e conquista.

```prisma
model ConquistaUsuario {
  id              String @id @default(cuid())
  usuarioId       String
  usuario         Usuario @relation(fields: [usuarioId], references: [id])
  conquistaId     String
  conquista       Conquista @relation(fields: [conquistaId], references: [id])

  desbloqueadaEm  DateTime @default(now())

  @@unique([usuarioId, conquistaId])
}
```

### Documento

Documentos requeridos para conformidade.

```prisma
model Documento {
  id                String @id @default(cuid())
  usuarioId         String
  usuario           Usuario @relation(fields: [usuarioId], references: [id])

  tipo              String  // "CPF", "RG", "CCIR", "CAR", etc
  nome              String
  status            String  // "pendente", "em_analise", "aprovado", "rejeitado"
  dadosJson         String?  // JSON com dados do documento

  uploadedEm        DateTime?
  validadoEm        DateTime?
  criadoEm          DateTime @default(now())
}
```

**Tipos de Documento:**
- CPF/CNPJ
- RG/IE
- CCIR (Certificado de Cadastro de Imóvel Rural)
- CAR (Cadastro Ambiental Rural)
- CAF (Cadastro de Agricultura Familiar)
- Comprovante de endereço
- DAP (Declaração de Aptidão ao PRONAF)

### Programa

Programas governamentais da CONAB.

```prisma
model Programa {
  id                    String @id
  nome                  String
  descricao             String
  requisitosJson        String  // JSON com requisitos
  ativo                 Boolean @default(true)

  criadoEm              DateTime @default(now())

  eligibilidades        ElegibilidadePrograma[]
}
```

**Programas principais:**
1. **SICAN**: Sistema de Cadastro Nacional
2. **PAA**: Programa de Aquisição de Alimentos
3. **PRONAF**: Programa Nacional de Fortalecimento da Agricultura Familiar

### ElegibilidadePrograma

Status de elegibilidade do usuário para cada programa.

```prisma
model ElegibilidadePrograma {
  id                String @id @default(cuid())
  usuarioId         String
  usuario           Usuario @relation(fields: [usuarioId], references: [id])
  programaId        String
  programa          Programa @relation(fields: [programaId], references: [id])

  status            String  // "nao_elegivel", "elegivel", "inscrito"
  scoreConformidade Int     // 0-100
  motivoBloqueio    String?
  atualizadoEm      DateTime @updatedAt

  @@unique([usuarioId, programaId])
}
```

### ValidacaoCheckpoint

Resultado de validação de conformidade.

```prisma
model ValidacaoCheckpoint {
  id                String @id @default(cuid())
  usuarioId         String
  checkpointId      String
  checkpoint        Checkpoint @relation(fields: [checkpointId], references: [id])

  scoreConformidade Int  // 0-100
  resultadoJson     String  // Detalhes da validação
  recomendacoesJson String?  // Recomendações de melhoria

  validadoEm        DateTime @default(now())
}
```

### Sessao

Sessão de interação do usuário.

```prisma
model Sessao {
  id                 String @id @default(cuid())
  usuarioId          String
  usuario            Usuario @relation(fields: [usuarioId], references: [id])

  checkpointAtual    String?
  status             String @default("ativa")

  iniciadaEm         DateTime @default(now())
  finalizadaEm       DateTime?
  ultimaAtividadeEm  DateTime @default(now())

  mensagens          Mensagem[]
}
```

### Mensagem

Mensagens do chat entre usuário e Agrinho.

```prisma
model Mensagem {
  id            String @id @default(cuid())
  sessaoId      String
  sessao        Sessao @relation(fields: [sessaoId], references: [id])

  role          String  // "user" | "assistant" | "system"
  conteudo      String
  checkpointId  String?
  checkpoint    Checkpoint? @relation(fields: [checkpointId], references: [id])
  tokensUsados  Int?

  criadaEm      DateTime @default(now())
}
```

### HistoricoXP

Registro de ganho de XP.

```prisma
model HistoricoXP {
  id            String @id @default(cuid())
  usuarioId     String
  usuario       Usuario @relation(fields: [usuarioId], references: [id])

  quantidade    Int
  fonte         String  // "checkpoint_completado", "badge_desbloqueado", etc
  descricao     String
  checkpointId  String?
  conquistaId   String?

  criadoEm      DateTime @default(now())
}
```

## Índices

```prisma
@@index([usuarioId, criadoEm])  // HistoricoXP
@@index([usuarioId])             // Mensagem
@@index([sessaoId])              // Mensagem
@@unique([usuarioId, trilhaId])  // ProgressoTrilha
@@unique([usuarioId, checkpointId])  // ProgressoCheckpoint
```

## Relacionamentos

### 1:N (Um para Muitos)
- Usuario → Sessao
- Usuario → Documento
- Usuario → HistoricoXP
- Trilha → Checkpoint
- Sessao → Mensagem

### N:N (Muitos para Muitos)
- Usuario ←→ Conquista (via ConquistaUsuario)
- Usuario ←→ Programa (via ElegibilidadePrograma)
- Usuario ←→ Trilha (via ProgressoTrilha)
- Usuario ←→ Checkpoint (via ProgressoCheckpoint)

### Auto-Referência
- Checkpoint ←→ Checkpoint (pré-requisitos)

## Migrations

```bash
# Criar migration
npx prisma migrate dev --name init

# Aplicar migrations
npx prisma migrate deploy

# Reset database
npx prisma migrate reset
```

## Seed

```bash
# Popular banco com dados iniciais
npx prisma db seed
```

## Estatísticas

- **15 modelos** principais
- **80+ campos** no total
- **10+ índices** para performance
- **20+ relacionamentos** entre modelos

## Melhorias Futuras

- [ ] Adicionar soft delete (deletedAt)
- [ ] Audit log para mudanças críticas
- [ ] Versionamento de documentos
- [ ] Cache de elegibilidade
- [ ] Particionamento de histórico
- [ ] Replicação para leitura
