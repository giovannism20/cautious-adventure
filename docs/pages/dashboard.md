# Dashboard

**Arquivo**: `/src/app/dashboard/page.tsx`

## Descrição

Painel principal do usuário que exibe estatísticas, progresso, trilhas disponíveis e conquistas recentes.

## Autenticação

```tsx
useEffect(() => {
  const id = localStorage.getItem("usuarioId");
  if (!id) {
    router.push("/onboard"); // Redireciona se não autenticado
    return;
  }
  setUsuarioId(id);
  loadDashboard(id);
  loadTrilhas(id);
}, [router]);
```

## Seções do Dashboard

### 1. Header do Usuário

**Informações exibidas:**
- Nome do usuário com emoji de saudação (👋)
- Nível atual
- Título (ex: "Iniciante", "Aprendiz", etc.)
- XP total acumulado
- Barra de progresso para próximo nível
- XP faltante para próximo nível

```tsx
<h1>Olá, {dashboard.usuario.nome}! 👋</h1>
<span>Nível {dashboard.usuario.nivel}</span>
<span>{dashboard.usuario.titulo}</span>
<div className="text-5xl">{dashboard.usuario.xpTotal}</div>
```

### 2. Grid de Progresso

Três cards com métricas principais:

#### Checkpoints
- Completos vs Total
- Percentual de conclusão
- Barra de progresso azul
- Ícone visual

#### Trilhas
- Completas vs Total
- Percentual de conclusão
- Barra de progresso roxa
- Status de cada trilha

#### Conformidade
- Score global (%)
- Gráfico circular animado
- Cor verde indicando status
- SVG customizado

```tsx
// Gráfico circular conformidade
<svg className="w-32 h-32">
  <circle r="56" stroke="#10b981"
    strokeDasharray={`${(score / 100) * 351.68} 351.68`} />
</svg>
```

### 3. Trilhas Disponíveis

**Grid responsivo** (1 coluna mobile, 2 colunas desktop)

Para cada trilha:
- Ícone temático (emoji)
- Nome e descrição
- Badge de status:
  - 🔒 Bloqueado (cinza)
  - ✨ Disponível (azul)
  - ⏳ Em Progresso (amarelo)
  - ✅ Completo (verde)
- Barra de progresso (XP ganho / XP total)
- Link clicável (exceto se bloqueada)

```tsx
<Link href={`/trilhas/${trilha.id}`}>
  <div className={statusColors[trilha.status]}>
    {trilha.icone} {trilha.nome}
  </div>
</Link>
```

### 4. Conquistas Recentes

**Grid de badges** (2 colunas mobile, 5 colunas desktop)

Para cada conquista:
- Ícone grande (emoji)
- Nome da conquista
- Raridade com cor:
  - **Comum**: cinza
  - **Rara**: azul
  - **Épica**: laranja
  - **Lendária**: roxo
- Background gradiente amarelo

```tsx
{dashboard.conquistas.recentes.map((conquista) => (
  <div className="from-yellow-50 to-yellow-100 border-yellow-300">
    <div className="text-5xl">{conquista.icone}</div>
    <div>{conquista.nome}</div>
    <div className={raridadeColors[conquista.raridade]}>
      {conquista.raridade}
    </div>
  </div>
))}
```

## Estado

```tsx
const [dashboard, setDashboard] = useState<DashboardData | null>(null);
const [trilhas, setTrilhas] = useState<TrilhaResumo[]>([]);
const [loading, setLoading] = useState(true);
const [usuarioId, setUsuarioId] = useState<string | null>(null);
```

## API Integration

### GET /api/dashboard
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
    checkpoints: { completos: number; total: number; percentual: number };
    trilhas: { completas: number; total: number; percentual: number };
  };
  conformidade: {
    scoreGlobal: number;
  };
  conquistas: {
    recentes: Array<{
      nome: string;
      icone: string;
      raridade: string;
    }>;
    total: number;
  };
}
```

### GET /api/trilhas
```typescript
interface TrilhaResumo {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  status: "bloqueado" | "desbloqueado" | "em_progresso" | "concluido";
  xpTotal: number;
  xpGanho: number;
  percentualCompleto: number;
}
```

## Responsividade

### Breakpoints
```tsx
// Grid de progresso
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">

// Grid de trilhas
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">

// Grid de conquistas
<div className="grid grid-cols-2 md:grid-cols-5 gap-4">
```

## Loading State

```tsx
if (loading || !dashboard) {
  return (
    <div className="min-h-screen ... flex items-center justify-center">
      <div className="text-2xl text-gray-600">Carregando...</div>
    </div>
  );
}
```

## Navegação

### Links Internos
- Cada trilha → `/trilhas/[id]`
- Logo/título → pode adicionar link para home

## Cores e Tema

### Gradiente de fundo
```css
bg-gradient-to-br from-green-50 via-blue-50 to-green-100
```

### Status das trilhas
```tsx
const statusColors = {
  bloqueado: "border-gray-300 bg-gray-100 opacity-50 cursor-not-allowed",
  desbloqueado: "border-green-300 bg-gradient-to-br from-green-50 to-blue-50",
  em_progresso: "border-green-300 bg-gradient-to-br from-green-50 to-blue-50",
  concluido: "border-green-300 bg-gradient-to-br from-green-50 to-blue-50",
};
```

### Raridade de conquistas
```tsx
const raridadeColors = {
  comum: "text-gray-600",
  rara: "text-blue-600",
  epica: "text-orange-600",
  lendaria: "text-purple-600",
};
```

## Performance

### Otimizações
- Carregamento paralelo de dados (dashboard + trilhas)
- Memoização pode ser adicionada para listas grandes
- Imagens otimizadas (emojis nativos)

## Exemplo de Fluxo

```
1. Usuário faz login/cadastro
2. Redireciona para /dashboard
3. Carrega dados do usuário
4. Exibe estatísticas e progresso
5. Usuário clica em uma trilha
6. Navega para /trilhas/[id]
```

## Melhorias Futuras

- [ ] Adicionar gráfico de XP ao longo do tempo
- [ ] Ranking de usuários
- [ ] Notificações de novas conquistas
- [ ] Filtros para trilhas
- [ ] Exportar relatório de conformidade
- [ ] Integração com calendário (prazos)
- [ ] Modo escuro
- [ ] Personalização de avatar
