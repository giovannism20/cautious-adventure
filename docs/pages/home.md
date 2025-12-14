# Página Inicial

**Arquivo**: `/src/app/page.tsx`

## Descrição

Landing page do Agrinho que apresenta o sistema e suas funcionalidades principais. Serve como ponto de entrada para novos usuários.

## Funcionalidades

### Seções

#### 1. Hero Section
- Título principal: "Bem-vindo ao Agrinho!"
- Descrição do assistente gamificado
- CTA principal: "Começar Agora"
- Emoji do Agrinho: 🌾

#### 2. Features Section
Apresenta 3 cards com as principais funcionalidades:

**🎮 Sistema Gamificado**
- XP, níveis e conquistas
- Progresso visual
- Motivação contínua

**🗺️ Trilhas Interativas**
- Jornadas estruturadas
- Checkpoints sequenciais
- Desbloqueio progressivo

**🤖 Assistente Inteligente**
- IA conversacional
- Coleta de dados guiada
- Validação automática

#### 3. Call-to-Action
- Botão secundário para dashboard (se já cadastrado)
- Incentivo para iniciar a jornada

## Componentes Visuais

### Gradientes
```tsx
className="bg-gradient-to-br from-green-50 via-blue-50 to-green-100"
```

### Cores do Tema
- **Verde primário**: `green-600` / `green-700`
- **Azul secundário**: `blue-50`
- **Texto**: `gray-900` / `gray-700`

## Navegação

### Rotas de Saída
- `/onboard` - Cadastro de novos usuários
- `/dashboard` - Dashboard para usuários existentes

## Props

Nenhuma prop (página estática).

## Estado

Nenhum estado gerenciado (componente server-rendered).

## Exemplos de Uso

```tsx
// Renderização automática na rota "/"
// Não requer configuração adicional
```

## Melhorias Futuras

- [ ] Adicionar vídeo explicativo
- [ ] Depoimentos de usuários
- [ ] Estatísticas de sucesso
- [ ] FAQ section
- [ ] Links para redes sociais
