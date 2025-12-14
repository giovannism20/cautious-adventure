# Página de Trilha

**Arquivo**: `/src/app/trilhas/[id]/page.tsx`

## Descrição

Página que exibe o mapa visual de uma trilha específica com todos os seus checkpoints em um layout estilo Duolingo, com estradinha de terra conectando os cards.

## Parâmetros de Rota

```typescript
params: Promise<{ id: string }> // ID da trilha (ex: "trilha_cadastro_sican")
```

## Autenticação

```tsx
useEffect(() => {
  const usuarioId = localStorage.getItem("usuarioId");
  if (!usuarioId) {
    router.push("/onboard");
    return;
  }
  loadTrilha(usuarioId);
}, [params.id, router]);
```

## Layout Visual

### 1. Header da Trilha

**Elementos:**
- Botão "← Voltar ao Dashboard"
- Ícone grande da trilha (emoji, 8xl)
- Nome da trilha (título grande)
- Descrição da trilha
- Barra de progresso:
  - Checkpoints completos / total
  - XP ganho / XP total
  - Percentual visual

```tsx
<div className="text-center mb-12">
  <div className="text-8xl mb-4">{trilha.icone}</div>
  <h1>{trilha.nome}</h1>
  <p>{trilha.descricao}</p>

  {/* Progress Bar */}
  <div className="bg-green-500" style={{ width: `${percentual}%` }} />
</div>
```

### 2. Mapa de Checkpoints (Estilo Duolingo)

#### Estradinha de Terra

Visual temático conectando os checkpoints:

```tsx
<div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 -z-10 w-16">
  {/* Estrada de terra com textura */}
  <div style={{
    background: 'linear-gradient(to right, #8B7355, #A0826D, #C4A57B, #A0826D, #8B7355)',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)'
  }}>
    {/* Textura pontilhada */}
    <div style={{
      backgroundImage: 'radial-gradient(circle, #654321 1px, transparent 1px)',
      backgroundSize: '8px 8px'
    }} />
  </div>
  {/* Bordas verdes (vegetação) */}
  <div className="bg-green-800 opacity-40" />
</div>
```

#### Cards de Checkpoint

Layout alternado (esquerda/direita):

```tsx
{trilha.checkpoints.map((checkpoint, index) => {
  const isLeft = index % 2 === 0;
  const isInteractive = ["desbloqueado", "em_progresso"].includes(checkpoint.status);

  return (
    <div className={`flex ${isLeft ? "justify-start" : "justify-end"}`}>
      <div className={STATUS_COLORS[checkpoint.status]}>
        {/* Conteúdo do checkpoint */}
      </div>
    </div>
  );
})}
```

## Status de Checkpoints

### Cores

```typescript
const STATUS_COLORS = {
  bloqueado: "bg-gray-300 border-gray-400",
  desbloqueado: "bg-blue-100 border-blue-400 hover:scale-105 cursor-pointer",
  em_progresso: "bg-yellow-100 border-yellow-500 hover:scale-105 cursor-pointer",
  concluido: "bg-green-100 border-green-500",
};
```

### Ícones

```typescript
const STATUS_ICONS = {
  bloqueado: "🔒",
  desbloqueado: "✨",
  em_progresso: "⏳",
  concluido: "✅",
};
```

## Interatividade

### Clique no Checkpoint

```tsx
<div onClick={
  isInteractive
    ? () => router.push(`/checkpoint/${checkpoint.id}`)
    : undefined
}>
  {/* Card do checkpoint */}
  <button>
    {checkpoint.status === "em_progresso" ? "Continuar" : "Iniciar"}
  </button>
</div>
```

### Estados Interativos
- **Desbloqueado**: Clicável, hover com scale
- **Em Progresso**: Clicável, hover com scale, mostra tentativas
- **Bloqueado**: Não clicável, opacidade reduzida
- **Concluído**: Não clicável, mostra XP ganho

## Informações do Checkpoint

Cada card exibe:
- Tipo (COLETA, VALIDAÇÃO, INFO, QUIZ)
- Nome do checkpoint
- Descrição
- XP de recompensa
- Ícone de status
- Progresso (se em andamento)
- XP ganho (se concluído)
- Botão de ação (Iniciar/Continuar)

```tsx
<div>
  <div className="uppercase">{checkpoint.tipo}</div>
  <h3>{checkpoint.nome}</h3>
  <p>{checkpoint.descricao}</p>
  <span>+{checkpoint.xpRecompensa} XP</span>

  {checkpoint.status === "em_progresso" && (
    <span>{checkpoint.progresso.tentativas} tentativas</span>
  )}

  {checkpoint.status === "concluido" && (
    <span>+{checkpoint.progresso.xpGanho} XP ganho</span>
  )}
</div>
```

## Trilha Completa

Quando todos checkpoints estão concluídos:

```tsx
{trilha.status === "concluido" && (
  <div className="bg-green-100 border-green-500">
    <div className="text-6xl">🎉</div>
    <h2>Trilha Completa!</h2>
    <p>Parabéns! Você completou a trilha "{trilha.nome}"
       e ganhou {trilha.progresso.xpGanho} XP!</p>
    <Link href="/dashboard">Voltar ao Dashboard</Link>
  </div>
)}
```

## Estado

```typescript
const [trilha, setTrilha] = useState<TrilhaCompleta | null>(null);
const [loading, setLoading] = useState(true);
```

## API Integration

### GET /api/trilhas/[id]

**Query params:**
```typescript
?usuarioId=uuid
```

**Resposta:**
```typescript
interface TrilhaCompleta {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  status: "bloqueado" | "desbloqueado" | "em_progresso" | "concluido";
  xpTotal: number;
  checkpoints: CheckpointDetalhado[];
  progresso: {
    checkpointsCompletos: number;
    checkpointsTotal: number;
    percentual: number;
    xpGanho: number;
  };
}
```

## Animações

### Hover Effects
```css
hover:scale-105      /* Cards interativos */
transition-all       /* Transições suaves */
duration-300         /* 300ms */
```

### Progress Bar
```css
transition-all duration-500  /* Animação da barra */
```

## Responsividade

```tsx
<div className="container mx-auto px-4">      // Container responsivo
<div className="max-w-2xl mx-auto">           // Largura máxima
<div className="max-w-xs">                     // Cards de checkpoint
```

## Loading State

```tsx
if (loading || !trilha) {
  return (
    <div className="flex items-center justify-center">
      <div>Carregando trilha...</div>
    </div>
  );
}
```

## Exemplo de Fluxo

```
1. Usuário clica em trilha no dashboard
2. Navega para /trilhas/[id]
3. Sistema carrega trilha e checkpoints
4. Exibe mapa visual com progresso
5. Usuário clica em checkpoint desbloqueado
6. Navega para /checkpoint/[id]
7. Após completar, volta para trilha
8. Próximo checkpoint é desbloqueado automaticamente
```

## Melhorias Futuras

- [ ] Animação de desbloqueio de checkpoint
- [ ] Sons ao completar checkpoint
- [ ] Parallax na estradinha
- [ ] Adicionar ícones temáticos por tipo de checkpoint
- [ ] Tooltip com preview do checkpoint
- [ ] Linha do tempo com datas de conclusão
- [ ] Compartilhar progresso nas redes sociais
- [ ] Visualização compacta vs expandida
