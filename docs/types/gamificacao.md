# Tipos de Gamificação

**Arquivo**: `/src/types/gamificacao.ts`

## Descrição

Definições TypeScript para todo o sistema de gamificação: níveis, XP, conquistas e dashboard.

## Tipos Principais

### NivelInfo

Informações sobre um nível específico.

```typescript
export interface NivelInfo {
  nivel: number;          // 1-10
  xpNecessario: number;   // XP mínimo para alcançar
  titulo: string;         // Título do nível
}
```

**Exemplo:**
```typescript
{
  nivel: 5,
  xpNecessario: 1000,
  titulo: "Profissional"
}
```

### NIVEIS

Tabela completa de progressão de níveis.

```typescript
export const NIVEIS: NivelInfo[] = [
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

### ResultadoXP

Resultado de uma operação de adição de XP.

```typescript
export interface ResultadoXP {
  xpGanho: number;        // XP adicionado
  xpTotal: number;        // XP total após adição
  nivelAnterior: number;  // Nível antes da adição
  nivelNovo: number;      // Nível após adição
  subiu: boolean;         // true se subiu de nível
  novoNivel?: NivelInfo;  // Informações do novo nível (se subiu)
}
```

**Exemplo (sem subir de nível):**
```typescript
{
  xpGanho: 25,
  xpTotal: 75,
  nivelAnterior: 1,
  nivelNovo: 1,
  subiu: false
}
```

**Exemplo (com subida de nível):**
```typescript
{
  xpGanho: 50,
  xpTotal: 150,
  nivelAnterior: 1,
  nivelNovo: 2,
  subiu: true,
  novoNivel: {
    nivel: 2,
    xpNecessario: 100,
    titulo: "Aprendiz"
  }
}
```

## Conquistas

### Conquista

Definição de uma conquista/badge.

```typescript
export interface Conquista {
  id: string;
  nome: string;
  descricao: string;
  icone: string;                      // Emoji
  categoria: CategoriaConquista;
  raridade: RaridadeConquista;
  condicoes: CondicoesConquista;
  xpBonus: number;
  criadaEm?: Date;
}
```

### CategoriaConquista

```typescript
export type CategoriaConquista = "progresso" | "maestria" | "especial";
```

**Categorias:**
- **progresso**: Baseado em quantidade (ex: completar N trilhas)
- **maestria**: Baseado em qualidade (ex: pontuação perfeita)
- **especial**: Conquistas únicas do contexto CONAB

### RaridadeConquista

```typescript
export type RaridadeConquista = "comum" | "rara" | "epica" | "lendaria";
```

**XP por Raridade:**
- **comum**: 50-100 XP
- **rara**: 100-200 XP
- **épica**: 200-500 XP
- **lendária**: 500-1000 XP

### CondicoesConquista

União de tipos para diferentes condições.

```typescript
export type CondicoesConquista =
  | { tipo: "completar_trilhas"; quantidade: number | "todas" }
  | { tipo: "completar_checkpoints"; quantidade: number }
  | { tipo: "validacao_perfeita"; tentativas?: number; score?: number }
  | { tipo: "trilha_especifica"; trilhaId: string }
  | { tipo: "elegibilidade_programa"; programaId: string }
  | { tipo: "elegibilidade_todos_programas" }
  | { tipo: "tempo_trilha"; horas?: number }
  | { tipo: "nivel_atingido"; nivel: number };
```

**Exemplos:**

```typescript
// Completar 3 trilhas
{ tipo: "completar_trilhas", quantidade: 3 }

// Completar todas as trilhas
{ tipo: "completar_trilhas", quantidade: "todas" }

// Validação perfeita na primeira tentativa
{ tipo: "validacao_perfeita", tentativas: 1, score: 100 }

// Completar trilha específica
{ tipo: "trilha_especifica", trilhaId: "trilha_cadastro_sican" }

// Elegível para programa
{ tipo: "elegibilidade_programa", programaId: "programa_paa" }

// Completar trilha em menos de 24h
{ tipo: "tempo_trilha", horas: 24 }

// Atingir nível 5
{ tipo: "nivel_atingido", nivel: 5 }
```

## Dashboard

### DashboardData

Dados completos do dashboard do usuário.

```typescript
export interface DashboardData {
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
      desbloqueadaEm: Date | string;
    }>;
    total: number;
  };
  historicoXP: Array<{
    quantidade: number;
    fonte: string;
    descricao: string;
    criadoEm: Date | string;
    checkpointId?: string;
    conquistaId?: string;
  }>;
}
```

**Exemplo de uso:**

```typescript
const dashboard: DashboardData = {
  usuario: {
    nome: "João Silva",
    nivel: 3,
    titulo: "Praticante",
    xpTotal: 350,
    proximoNivel: {
      nivel: 4,
      xpNecessario: 600,
      xpFaltam: 250,
      percentual: 20
    }
  },
  progresso: {
    checkpoints: {
      completos: 4,
      total: 10,
      percentual: 40
    },
    trilhas: {
      completas: 1,
      total: 2,
      percentual: 50
    }
  },
  conformidade: {
    scoreGlobal: 67,
    detalhes: [
      {
        programaId: "programa_sican",
        programaNome: "SICAN",
        score: 100,
        status: "elegivel"
      },
      {
        programaId: "programa_paa",
        programaNome: "PAA",
        score: 33,
        status: "nao_elegivel"
      }
    ]
  },
  conquistas: {
    recentes: [
      {
        nome: "Primeiros Passos 🌱",
        descricao: "Complete sua primeira trilha",
        icone: "🌱",
        raridade: "comum",
        desbloqueadaEm: "2025-01-15T10:30:00.000Z"
      }
    ],
    total: 3
  },
  historicoXP: [
    {
      quantidade: 25,
      fonte: "checkpoint_completado",
      descricao: "Checkpoint: CCIR (INCRA)",
      criadoEm: "2025-01-15T10:25:00.000Z",
      checkpointId: "checkpoint_ccir"
    }
  ]
};
```

## Helpers e Utilitários

### calcularProgressoNivel()

Calcula o progresso percentual para o próximo nível.

```typescript
export function calcularProgressoNivel(
  xpAtual: number,
  nivelAtual: number
): number {
  const nivel = NIVEIS.find((n) => n.nivel === nivelAtual);
  const proximoNivel = NIVEIS.find((n) => n.nivel === nivelAtual + 1);

  if (!nivel || !proximoNivel) return 100;

  const xpNecessario = proximoNivel.xpNecessario - nivel.xpNecessario;
  const xpProgresso = xpAtual - nivel.xpNecessario;

  return Math.min(100, (xpProgresso / xpNecessario) * 100);
}
```

**Exemplo:**
```typescript
// Nível 2 (100 XP) → Nível 3 (300 XP)
// XP atual: 200
const progresso = calcularProgressoNivel(200, 2);
// Resultado: 50% (metade do caminho)
```

### formatarRaridade()

Formata a raridade com cor apropriada.

```typescript
export function formatarRaridade(raridade: RaridadeConquista): string {
  const cores = {
    comum: "text-gray-600",
    rara: "text-blue-600",
    epica: "text-orange-600",
    lendaria: "text-purple-600",
  };

  return cores[raridade];
}
```

### getTituloNivel()

Obtém o título de um nível específico.

```typescript
export function getTituloNivel(nivel: number): string {
  const nivelInfo = NIVEIS.find((n) => n.nivel === nivel);
  return nivelInfo?.titulo || "Desconhecido";
}
```

## Constantes

### FontesXP

```typescript
export const FONTES_XP = {
  CHECKPOINT_COMPLETADO: "checkpoint_completado",
  BADGE_DESBLOQUEADO: "badge_desbloqueado",
  TRILHA_COMPLETA: "trilha_completa",
  VALIDACAO_PERFEITA: "validacao_perfeita",
  PRIMEIRO_LOGIN: "primeiro_login",
} as const;
```

### StatusElegibilidade

```typescript
export const STATUS_ELEGIBILIDADE = {
  NAO_ELEGIVEL: "nao_elegivel",
  ELEGIVEL: "elegivel",
  INSCRITO: "inscrito",
} as const;
```

## Type Guards

### isConquistaDesbloqueada()

```typescript
export function isConquistaDesbloqueada(
  conquista: any
): conquista is ConquistaUsuario {
  return conquista && "desbloqueadaEm" in conquista;
}
```

## Exports

```typescript
export type {
  NivelInfo,
  ResultadoXP,
  Conquista,
  CategoriaConquista,
  RaridadeConquista,
  CondicoesConquista,
  DashboardData,
};

export { NIVEIS, FONTES_XP, STATUS_ELEGIBILIDADE };

export {
  calcularProgressoNivel,
  formatarRaridade,
  getTituloNivel,
  isConquistaDesbloqueada,
};
```

## Uso em Componentes

```typescript
import type { DashboardData, NivelInfo } from "@/types/gamificacao";
import { NIVEIS, formatarRaridade } from "@/types/gamificacao";

function DashboardComponent() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);

  // Usar NIVEIS para exibir progressão
  const nivelAtual = NIVEIS.find((n) => n.nivel === dashboard?.usuario.nivel);

  return (
    <div>
      <span className={formatarRaridade("epica")}>
        Épica
      </span>
    </div>
  );
}
```
