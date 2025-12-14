# Sistema de Análise de Risco Rural 🌾

Sistema inteligente de classificação de risco e recomendação de seguros para produtores rurais, powered by OpenAI GPT-4.

## 📋 Descrição

Esta aplicação web conversacional coleta informações de produtores rurais através de um chat interativo, analisa o perfil de risco usando Inteligência Artificial, e recomenda planos de seguro personalizados. Todo o processo é em português e otimizado para o contexto rural brasileiro.

## 🚀 Funcionalidades

- **Chat Conversacional Inteligente**: Assistente IA que conduz a conversa de forma natural
- **Análise de Risco Automatizada**: Classificação em múltiplas categorias (Legal/Financeiro, Agrícola, Patrimonial, Vida)
- **Recomendações Personalizadas**: Sugestões priorizadas de seguros baseadas no perfil de risco
- **Plano de Ação Proativo**: Ações concretas para reduzir riscos identificados
- **Persistência de Dados**: Histórico de conversas e análises em SQLite
- **Interface Responsiva**: Design moderno e adaptável para desktop e mobile

## 🛠️ Stack Tecnológica

- **Frontend**: Next.js 14+ (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes (Node.js)
- **IA**: OpenAI GPT-4 API
- **Banco de Dados**: SQLite + Prisma ORM
- **Validação**: Zod

## 📦 Pré-requisitos

- Node.js 18+ e npm
- Conta OpenAI com API Key (https://platform.openai.com/)

## 🔧 Configuração

### 1. Configurar Variáveis de Ambiente

Edite o arquivo `.env.local` e adicione sua API Key da OpenAI:

```env
OPENAI_API_KEY=sk-sua-chave-api-aqui
DATABASE_URL="file:./dev.db"
```

**IMPORTANTE**: Substitua `sk-sua-chave-api-aqui` pela sua chave real da OpenAI.

### 2. Iniciar o Servidor

```bash
npm run dev
```

A aplicação estará disponível em: **http://localhost:3000**

## 📱 Como Usar

1. **Acesse a página inicial** em `http://localhost:3000`
2. **Clique em "Iniciar Análise Gratuita"**
3. **Responda as perguntas do assistente** de forma natural
4. **Confirme os dados coletados** quando solicitado
5. **Aguarde a análise** (~10-30 segundos)
6. **Visualize o relatório completo** com recomendações

## 🏗️ Arquitetura

```
Usuário → Chat Interface
         ↓
    API /api/chat
         ↓
    Conversation Manager + OpenAI GPT-4
         ↓
    API /api/analise
         ↓
    Risk Analyzer + GPT-4
         ↓
    Página de Resultados
```

## 📊 Custos Estimados (OpenAI)

- **Por análise completa**: ~5.000-8.000 tokens
- **Custo**: ~$0.15-$0.30 USD por análise

## 🐛 Troubleshooting

### Chat não responde

1. Verifique se a API Key da OpenAI é válida no `.env.local`
2. Confirme que você tem créditos disponíveis na conta OpenAI
3. Verifique o console do navegador para erros

### Erro de banco de dados

```bash
npx prisma migrate dev
npx prisma generate
```

## 🚀 Deploy

### Vercel (Recomendado)

```bash
vercel
```

Configure `OPENAI_API_KEY` nas variáveis de ambiente do projeto na Vercel.

## 📝 Estrutura do Projeto

```
hacktanga/
├── src/app/              # Páginas e API Routes
├── src/lib/ai/           # Lógica de IA (OpenAI)
├── src/lib/db/           # Banco de dados (Prisma)
├── src/types/            # TypeScript types
├── prisma/               # Schema e migrações
└── .env.local            # Variáveis de ambiente
```

---

Desenvolvido com ❤️ usando Claude Code e OpenAI GPT-4
