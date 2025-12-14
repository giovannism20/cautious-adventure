# API Dashboard

**Arquivo**: `/src/app/api/dashboard/route.ts`

## Descrição

Endpoint que retorna dados completos do dashboard do usuário, incluindo estatísticas, progresso, conquistas e conformidade.

## Endpoint

```
GET /api/dashboard
```

## Request

### Query Parameters

```typescript
?usuarioId=string  // ID do usuário (obrigatório)
```

### Exemplo
```
GET /api/dashboard?usuarioId=cm123456789abcdef
```

## Response

### Success (200)

```typescript
interface DashboardData {
  usuario: {
    nome: string;
    nivel: number;
    titulo: string;
    xpTotal: number;
    proximoNivel: {
      nivel: number;
      xpNecessario: number;
      xpFaltam: number;
      percentual: number;
    };
  };
  progresso: {
    checkpoints: {
      completos: number;
      total: number;
      percentual: number;
    };
    trilhas: {
      completas: number;
      total: number;
      percentual: number;
    };
  };
  conformidade: {
    scoreGlobal: number;
    detalhes: Array<{
      programaId: string;
      programaNome: string;
      score: number;
      status: string;
    }>;
  };
  conquistas: {
    recentes: Array<{
      nome: string;
      descricao: string;
      icone: string;
      raridade: string;
      desbloqueadaEm: string;
    }>;
    total: number;
  };
  historicoXP: Array<{
    quantidade: number;
    fonte: string;
    descricao: string;
    criadoEm: string;
    checkpointId?: string;
    conquistaId?: string;
  }>;
}
```

### Exemplo Completo
```json
{
  "usuario": {
    "nome": "João Silva",
    "nivel": 2,
    "titulo": "Aprendiz",
    "xpTotal": 150,
    "proximoNivel": {
      "nivel": 3,
      "xpNecessario": 300,
      "xpFaltam": 150,
      "percentual": 50
    }
  },
  "progresso": {
    "checkpoints": {
      "completos": 2,
      "total": 10,
      "percentual": 20
    },
    "trilhas": {
      "completas": 0,
      "total": 2,
      "percentual": 0
    }
  },
  "conformidade": {
    "scoreGlobal": 45,
    "detalhes": [
      {
        "programaId": "programa_sican",
        "programaNome": "SICAN",
        "score": 33,
        "status": "nao_elegivel"
      },
      {
        "programaId": "programa_paa",
        "programaNome": "PAA",
        "score": 0,
        "status": "nao_elegivel"
      }
    ]
  },
  "conquistas": {
    "recentes": [
      {
        "nome": "Primeiros Passos 🌱",
        "descricao": "Complete sua primeira trilha",
        "icone": "🌱",
        "raridade": "comum",
        "desbloqueadaEm": "2025-01-15T10:30:00.000Z"
      }
    ],
    "total": 1
  },
  "historicoXP": [
    {
      "quantidade": 10,
      "fonte": "checkpoint_completado",
      "descricao": "Checkpoint: Validar CPF/CNPJ",
      "criadoEm": "2025-01-15T10:25:00.000Z",
      "checkpointId": "checkpoint_cpf_valido"
    },
    {
      "quantidade": 50,
      "fonte": "badge_desbloqueado",
      "descricao": "Badge desbloqueado: Primeiros Passos 🌱",
      "criadoEm": "2025-01-15T10:30:00.000Z",
      "conquistaId": "badge_primeira_trilha"
    }
  ]
}
```

### Error (400)

```json
{
  "error": "usuarioId é obrigatório"
}
```

### Error (404)

```json
{
  "error": "Usuário não encontrado"
}
```

## Lógica de Negócio

### 1. Validação

```typescript
const usuarioId = request.nextUrl.searchParams.get("usuarioId");

if (!usuarioId) {
  return NextResponse.json(
    { error: "usuarioId é obrigatório" },
    { status: 400 }
  );
}
```

### 2. Busca do Usuário

```typescript
const usuario = await prisma.usuario.findUnique({
  where: { id: usuarioId },
  include: {
    progressoTrilhas: { include: { trilha: true } },
    progressoCheckpoints: { include: { checkpoint: true } },
    conquistas: { include: { conquista: true } },
    eligibilidades: { include: { programa: true } },
    historicoXP: { orderBy: { criadoEm: "desc" }, take: 10 },
  },
});
```

### 3. Cálculo do Próximo Nível

```typescript
import { NIVEIS } from "@/types/gamificacao";

const nivelAtual = NIVEIS.find((n) => n.nivel === usuario.nivel);
const proximoNivel = NIVEIS.find((n) => n.nivel === usuario.nivel + 1);

const xpFaltam = proximoNivel
  ? proximoNivel.xpNecessario - usuario.xpTotal
  : 0;

const percentual = nivelAtual
  ? ((usuario.xpTotal - nivelAtual.xpNecessario) /
      (proximoNivel.xpNecessario - nivelAtual.xpNecessario)) * 100
  : 0;
```

### 4. Estatísticas de Progresso

```typescript
// Checkpoints
const checkpointsCompletos = usuario.progressoCheckpoints.filter(
  (p) => p.status === "concluido"
).length;
const totalCheckpoints = usuario.progressoCheckpoints.length;

// Trilhas
const trilhasCompletas = usuario.progressoTrilhas.filter(
  (p) => p.status === "concluido"
).length;
const totalTrilhas = usuario.progressoTrilhas.length;
```

### 5. Score de Conformidade

```typescript
const detalhesConformidade = usuario.eligibilidades.map((e) => ({
  programaId: e.programaId,
  programaNome: e.programa.nome,
  score: e.scoreConformidade,
  status: e.status,
}));

const scoreGlobal = detalhesConformidade.length > 0
  ? Math.round(
      detalhesConformidade.reduce((sum, d) => sum + d.score, 0) /
      detalhesConformidade.length
    )
  : 0;
```

### 6. Conquistas Recentes

```typescript
const conquistasRecentes = usuario.conquistas
  .slice(0, 5)  // Últimas 5
  .map((c) => ({
    nome: c.conquista.nome,
    descricao: c.conquista.descricao,
    icone: c.conquista.icone,
    raridade: c.conquista.raridade,
    desbloqueadaEm: c.desbloqueadaEm,
  }));
```

## Queries Geradas

O Prisma gera várias queries para buscar todos os dados:

```sql
-- 1. Buscar usuário
SELECT * FROM usuarios WHERE id = ?

-- 2. Buscar progressos de trilhas
SELECT * FROM progressos_trilhas WHERE usuarioId = ?

-- 3. Buscar progressos de checkpoints
SELECT * FROM progressos_checkpoints WHERE usuarioId = ?

-- 4. Buscar conquistas
SELECT * FROM conquistas_usuarios WHERE usuarioId = ?

-- 5. Buscar elegibilidades
SELECT * FROM eligibilidades_programa WHERE usuarioId = ?

-- 6. Buscar histórico XP
SELECT * FROM historico_xp WHERE usuarioId = ? ORDER BY criadoEm DESC LIMIT 10
```

## Performance

### Otimizações
- Usa `include` para fazer joins eficientes
- Limita histórico XP a últimos 10 registros
- Calcula dados no servidor (não no frontend)

### Tempo Médio
- ~200-300ms para buscar todos os dados
- Cache pode reduzir para ~50ms

### Melhorias Possíveis
```typescript
// 1. Cache com Redis
const cacheKey = `dashboard:${usuarioId}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

// 2. Revalidação incremental
export const revalidate = 60; // Next.js cache por 60s

// 3. Queries paralelas
const [usuario, programas] = await Promise.all([
  prisma.usuario.findUnique(...),
  prisma.programa.findMany(...)
]);
```

## Exemplo de Uso

### Frontend

```typescript
async function carregarDashboard(usuarioId: string) {
  const response = await fetch(`/api/dashboard?usuarioId=${usuarioId}`);

  if (!response.ok) {
    throw new Error('Erro ao carregar dashboard');
  }

  const data = await response.json();
  return data;
}

// Uso no componente
useEffect(() => {
  const usuarioId = localStorage.getItem('usuarioId');
  if (usuarioId) {
    carregarDashboard(usuarioId).then(setDashboard);
  }
}, []);
```

### cURL

```bash
curl "http://localhost:3000/api/dashboard?usuarioId=cm123456789abcdef"
```

## Dependências

### Prisma Models
- `Usuario`
- `ProgressoTrilha`
- `ProgressoCheckpoint`
- `ConquistaUsuario`
- `ElegibilidadePrograma`
- `HistoricoXP`

### Tipos TypeScript
- `DashboardData` - `@/types/gamificacao`
- `NIVEIS` - `@/types/gamificacao`

## Segurança

### Validações
- ✅ usuarioId obrigatório
- ✅ Verifica se usuário existe

### Melhorias
- [ ] Validar que usuarioId pertence ao usuário autenticado
- [ ] Rate limiting por usuário
- [ ] Sanitização de parâmetros

## Testing

```typescript
describe('GET /api/dashboard', () => {
  it('deve retornar dashboard completo', async () => {
    const usuario = await criarUsuarioTeste();

    const response = await fetch(`/api/dashboard?usuarioId=${usuario.id}`);
    const data = await response.json();

    expect(data.usuario.nome).toBe(usuario.nome);
    expect(data.progresso).toBeDefined();
    expect(data.conformidade).toBeDefined();
  });

  it('deve retornar erro se usuarioId falta', async () => {
    const response = await fetch('/api/dashboard');
    expect(response.status).toBe(400);
  });

  it('deve retornar erro se usuário não existe', async () => {
    const response = await fetch('/api/dashboard?usuarioId=invalido');
    expect(response.status).toBe(404);
  });
});
```

## Melhorias Futuras

- [ ] Adicionar filtros temporais (último mês, semana, etc)
- [ ] Gráfico de evolução de XP
- [ ] Comparação com outros usuários (ranking)
- [ ] Previsão de conclusão de trilhas
- [ ] Notificações pendentes
- [ ] Sugestões personalizadas de próximos passos
