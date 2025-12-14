# Documentação Agrinho

Bem-vindo à documentação completa do **Agrinho** - Assistente gamificado para conformidade CONAB.

## Índice

### 📱 Frontend
- [Página Inicial](./pages/home.md)
- [Onboarding](./pages/onboard.md)
- [Dashboard](./pages/dashboard.md)
- [Trilha](./pages/trilha.md)
- [Checkpoint](./pages/checkpoint.md)

### 🔌 API
- [Onboard API](./api/onboard.md)
- [Dashboard API](./api/dashboard.md)
- [Trilhas API](./api/trilhas.md)
- [Checkpoint Interagir API](./api/checkpoint-interagir.md)
- [Checkpoint Validar API](./api/checkpoint-validar.md)

### 📚 Bibliotecas
- [XP Manager](./lib/xp-manager.md)
- [Conquistas](./lib/conquistas.md)
- [Progression](./lib/progression.md)
- [Validador](./lib/validador.md)
- [Conversation Manager](./lib/conversation-manager.md)

### 🗃️ Tipos TypeScript
- [Tipos de Trilha](./types/trilha.md)
- [Tipos de Conformidade](./types/conformidade.md)
- [Tipos de Gamificação](./types/gamificacao.md)

### 🗄️ Database
- [Schema Prisma](./database/schema.md)
- [Seed Data](./database/seed.md)

## Visão Geral do Sistema

O Agrinho é um sistema gamificado projetado para ajudar produtores rurais a alcançar conformidade com os requisitos da CONAB (Companhia Nacional de Abastecimento).

### Principais Funcionalidades

#### 🎮 Gamificação
- **Sistema de XP**: 10 níveis de progressão
- **Conquistas**: 13 badges com diferentes raridades
- **Trilhas**: Caminhos de aprendizado estruturados
- **Checkpoints**: Tarefas interativas com recompensas

#### 🤖 Inteligência Artificial
- **Conversação Natural**: GPT-4 para coleta de dados
- **Validação Híbrida**: Checklist binário + análise contextual
- **Function Calling**: Extração estruturada de informações
- **Recomendações**: Sugestões priorizadas de melhorias

#### 📊 Conformidade CONAB
- **SICAN**: Sistema de Cadastro Nacional
- **PAA**: Programa de Aquisição de Alimentos
- **PRONAF**: Programa Nacional de Fortalecimento da Agricultura Familiar

### Arquitetura Técnica

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │   Home   │  │ Onboard  │  │Dashboard │  │  Trilha │ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
└────────────────────────┬────────────────────────────────┘
                         │
                    HTTP/REST
                         │
┌────────────────────────┴────────────────────────────────┐
│                    API Routes (Next.js)                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │ Onboard  │  │Dashboard │  │ Trilhas  │  │Checkpoint│ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
└────────────────────────┬────────────────────────────────┘
                         │
                    Prisma ORM
                         │
┌────────────────────────┴────────────────────────────────┐
│                  Lógica de Negócio                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │XP Manager│  │Conquistas│  │Progression│ │Validador│ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
│  ┌─────────────────────────────────────────────────┐    │
│  │      Conversation Manager (OpenAI GPT-4)        │    │
│  └─────────────────────────────────────────────────┘    │
└────────────────────────┬────────────────────────────────┘
                         │
                   SQLite Database
                         │
┌────────────────────────┴────────────────────────────────┐
│                   Banco de Dados                         │
│  15+ Tabelas: Usuario, Trilha, Checkpoint, Conquista,   │
│  Documento, Validacao, Programa, Sessao, etc.           │
└──────────────────────────────────────────────────────────┘
```

### Fluxo do Usuário

```mermaid
graph LR
    A[Landing Page] --> B[Onboarding]
    B --> C[Dashboard]
    C --> D[Selecionar Trilha]
    D --> E[Visualizar Checkpoints]
    E --> F[Interagir com Checkpoint]
    F --> G{Dados Completos?}
    G -->|Não| F
    G -->|Sim| H[Validar Conformidade]
    H --> I{Aprovado?}
    I -->|Sim| J[Ganhar XP + Desbloquear Próximo]
    I -->|Não| K[Ver Recomendações]
    K --> F
    J --> L{Trilha Completa?}
    L -->|Não| E
    L -->|Sim| C
```

## Começando

### Pré-requisitos
```bash
- Node.js 18+
- npm ou yarn
- OpenAI API Key
```

### Instalação
```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
```

### Desenvolvimento
```bash
npm run dev
```

### Build de Produção
```bash
npm run build
npm start
```

## Variáveis de Ambiente

```env
# OpenAI
OPENAI_API_KEY=sk-...

# Database
DATABASE_URL="file:./dev.db"

# Next.js
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Stack Tecnológica

- **Framework**: Next.js 16.0.10 (App Router)
- **Linguagem**: TypeScript 5.x
- **Database**: SQLite via Prisma ORM 5.22.0
- **AI**: OpenAI GPT-4 Turbo Preview
- **Styling**: Tailwind CSS 4.x
- **Validação**: Zod 4.1.13

## Contribuindo

Para contribuir com o projeto:

1. Leia a documentação completa
2. Crie uma branch para sua feature
3. Escreva testes se aplicável
4. Submeta um Pull Request

## Licença

Este projeto é proprietário da CONAB.

## Suporte

Para questões técnicas ou dúvidas, consulte a documentação específica de cada componente.
