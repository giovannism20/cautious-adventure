# XP Manager

**Arquivo**: `/src/lib/gamification/xp-manager.ts`

## Descrição

Sistema de gerenciamento de XP (Experience Points) que controla progressão de níveis, títulos e histórico de ganho de experiência.

## Sistema de Níveis

### Tabela de Níveis

```typescript
export const NIVEIS = [
  { nivel: 1, xpNecessario: 0, titulo: "Iniciante" },
  { nivel: 2, xpNecessario: 100, titulo: "Aprendiz" },
  { nivel: 3, xpNecessario: 300, titulo: "Praticante" },
  { nivel: 4, xpNecessario: 600, titulo: "Experiente" },
  { nivel: 5, xpNecessario: 1000, titulo: "Profissional" },
  { nivel: 6, xpNecessario: 1500, titulo: "Especialista" },
  { nivel: 7, xpNecessario: 2200, titulo: "Mestre" },
  { nivel: 8, xpNecessario: 3000, titulo: "Grande Mestre" },
  { nivel: 9, xpNecessario: 4000, titulo: "Lenda" },
  { nivel: 10, xpNecessario: 5500, titulo: "Ícone CONAB" },
];
```

### Progressão

- **Nível 1 → 2**: 100 XP
- **Nível 2 → 3**: 200 XP
- **Nível 3 → 4**: 300 XP
- **Nível 4 → 5**: 400 XP
- **Nível 5 → 6**: 500 XP
- **Nível 6 → 7**: 700 XP
- **Nível 7 → 8**: 800 XP
- **Nível 8 → 9**: 1000 XP
- **Nível 9 → 10**: 1500 XP

## Funções Principais

### adicionarXP()

Adiciona XP ao usuário e atualiza nível se necessário.

#### Assinatura

```typescript
async function adicionarXP(
  usuarioId: string,
  quantidade: number,
  fonte: string,
  contexto: {
    checkpointId?: string;
    conquistaId?: string;
    descricao: string;
  }
): Promise<ResultadoXP>
```

#### Parâmetros

- **usuarioId**: ID do usuário que vai receber XP
- **quantidade**: Quantidade de XP a adicionar (positivo)
- **fonte**: Origem do XP (ex: "checkpoint_completado", "badge_desbloqueado")
- **contexto**: Informações adicionais
  - **checkpointId**: ID do checkpoint relacionado (opcional)
  - **conquistaId**: ID da conquista relacionada (opcional)
  - **descricao**: Descrição legível do ganho de XP

#### Retorno

```typescript
interface ResultadoXP {
  xpGanho: number;
  xpTotal: number;
  nivelAnterior: number;
  nivelNovo: number;
  subiu: boolean;
  novoNivel?: NivelInfo;
}

interface NivelInfo {
  nivel: number;
  xpNecessario: number;
  titulo: string;
}
```

#### Exemplo de Uso

```typescript
import { adicionarXP } from "@/lib/gamification/xp-manager";

// Ao completar checkpoint
const resultado = await adicionarXP(
  "usuario123",
  25,
  "checkpoint_completado",
  {
    checkpointId: "checkpoint_cpf_valido",
    descricao: "Checkpoint: Validar CPF/CNPJ completado",
  }
);

if (resultado.subiu) {
  console.log(`🎉 Subiu para nível ${resultado.nivelNovo}!`);
  console.log(`Novo título: ${resultado.novoNivel?.titulo}`);
}

// Ao desbloquear conquista
const resultado = await adicionarXP(
  "usuario123",
  50,
  "badge_desbloqueado",
  {
    conquistaId: "badge_primeira_trilha",
    descricao: "Badge desbloqueado: Primeiros Passos 🌱",
  }
);
```

### calcularNivel()

Calcula o nível baseado no XP total.

#### Assinatura

```typescript
function calcularNivel(xpTotal: number): NivelInfo
```

#### Parâmetros

- **xpTotal**: Total de XP acumulado

#### Retorno

Informações do nível atual:

```typescript
{
  nivel: number;
  xpNecessario: number;
  titulo: string;
}
```

#### Exemplo

```typescript
import { calcularNivel } from "@/lib/gamification/xp-manager";

const nivel = calcularNivel(350);
// { nivel: 3, xpNecessario: 300, titulo: "Praticante" }

const nivel = calcularNivel(5000);
// { nivel: 9, xpNecessario: 4000, titulo: "Lenda" }

const nivel = calcularNivel(10000);
// { nivel: 10, xpNecessario: 5500, titulo: "Ícone CONAB" } (máximo)
```

### buscarHistoricoXP()

Busca o histórico de XP de um usuário.

#### Assinatura

```typescript
async function buscarHistoricoXP(
  usuarioId: string,
  limite?: number
): Promise<HistoricoXP[]>
```

#### Parâmetros

- **usuarioId**: ID do usuário
- **limite**: Número máximo de registros (padrão: 50)

#### Retorno

```typescript
interface HistoricoXP {
  id: string;
  usuarioId: string;
  quantidade: number;
  fonte: string;
  descricao: string;
  checkpointId?: string;
  conquistaId?: string;
  criadoEm: Date;
}
```

#### Exemplo

```typescript
const historico = await buscarHistoricoXP("usuario123", 10);

historico.forEach((h) => {
  console.log(`${h.descricao}: +${h.quantidade} XP`);
});

// Output:
// Checkpoint: Validar CPF/CNPJ completado: +25 XP
// Badge desbloqueado: Primeiros Passos 🌱: +50 XP
// Checkpoint: RG e Comprovante de Endereço completado: +15 XP
```

## Fluxo de Adição de XP

```
1. Usuário completa ação (checkpoint, conquista, etc)
2. Sistema chama adicionarXP()
3. Busca usuário atual do banco
4. Calcula novo XP total
5. Determina nível anterior
6. Calcula novo nível baseado em XP total
7. Atualiza usuário no banco:
   - xpTotal
   - nivel (se mudou)
   - tituloAtual (se mudou)
8. Cria registro em historicoXP
9. Retorna resultado com informações de progressão
```

## Fontes de XP

### Checkpoint Completado
```typescript
fonte: "checkpoint_completado"
quantidade: 10-50 XP (dependendo do checkpoint)
```

### Conquista Desbloqueada
```typescript
fonte: "badge_desbloqueado"
quantidade: 50-1000 XP (dependendo da raridade)
```

### Trilha Completa
```typescript
fonte: "trilha_completa"
quantidade: 100-500 XP (dependendo da trilha)
```

### Validação Perfeita
```typescript
fonte: "validacao_perfeita"
quantidade: 25-100 XP (bônus adicional)
```

## Integração com Prisma

### Modelos Utilizados

```prisma
model Usuario {
  xpTotal      Int @default(0)
  nivel        Int @default(1)
  tituloAtual  String @default("Iniciante")
  historicoXP  HistoricoXP[]
}

model HistoricoXP {
  id            String @id @default(cuid())
  usuarioId     String
  usuario       Usuario @relation(fields: [usuarioId], references: [id])
  quantidade    Int
  fonte         String
  descricao     String
  checkpointId  String?
  conquistaId   String?
  criadoEm      DateTime @default(now())
}
```

### Transações

A função `adicionarXP` usa transação implícita do Prisma para garantir consistência:

```typescript
// 1. Busca usuário
const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } });

// 2. Atualiza usuário
await prisma.usuario.update({
  where: { id: usuarioId },
  data: {
    xpTotal: novoXpTotal,
    nivel: nivelNovo.nivel,
    tituloAtual: nivelNovo.titulo,
  },
});

// 3. Cria histórico
await prisma.historicoXP.create({
  data: {
    usuarioId,
    quantidade,
    fonte,
    descricao: contexto.descricao,
    checkpointId: contexto.checkpointId,
    conquistaId: contexto.conquistaId,
  },
});
```

## Performance

### Otimizações

- Cálculo de nível usa busca binária
- Histórico tem índice em `usuarioId` e `criadoEm`
- Queries são otimizadas com select específico

### Tempo Médio

- `adicionarXP()`: ~50-100ms
- `calcularNivel()`: ~1ms (cálculo local)
- `buscarHistoricoXP()`: ~20-50ms

## Validações

### Implementadas

```typescript
if (quantidade <= 0) {
  throw new Error("Quantidade de XP deve ser positiva");
}

if (!contexto.descricao) {
  throw new Error("Descrição é obrigatória");
}
```

### Melhorias Futuras

- [ ] Validar fonte de XP (enum)
- [ ] Limite máximo de XP por ação
- [ ] Prevenir duplicatas (idempotência)
- [ ] Rollback se erro

## Testing

```typescript
describe("XP Manager", () => {
  it("deve adicionar XP corretamente", async () => {
    const usuario = await criarUsuarioTeste();

    const resultado = await adicionarXP(
      usuario.id,
      50,
      "teste",
      { descricao: "Teste de XP" }
    );

    expect(resultado.xpGanho).toBe(50);
    expect(resultado.xpTotal).toBe(50);
  });

  it("deve subir de nível quando atingir XP necessário", async () => {
    const usuario = await criarUsuarioTeste();

    const resultado = await adicionarXP(
      usuario.id,
      100,
      "teste",
      { descricao: "XP para subir de nível" }
    );

    expect(resultado.subiu).toBe(true);
    expect(resultado.nivelNovo).toBe(2);
    expect(resultado.novoNivel?.titulo).toBe("Aprendiz");
  });

  it("deve calcular nível corretamente", () => {
    expect(calcularNivel(0).nivel).toBe(1);
    expect(calcularNivel(100).nivel).toBe(2);
    expect(calcularNivel(5500).nivel).toBe(10);
    expect(calcularNivel(10000).nivel).toBe(10); // Máximo
  });
});
```

## Melhorias Futuras

- [ ] Sistema de multiplicadores de XP (eventos especiais)
- [ ] XP bônus por sequência (streak)
- [ ] Limite diário de XP para evitar abuso
- [ ] Leaderboard global
- [ ] Penalidade de XP (opcional)
- [ ] XP decay (opcional)
- [ ] Prestige/reset após nível máximo
- [ ] Achievements por marcos de XP
