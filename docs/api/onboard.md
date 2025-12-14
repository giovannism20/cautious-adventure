# API de Onboarding

**Arquivo**: `/src/app/api/onboard/route.ts`

## Descrição

Endpoint responsável por criar novos usuários no sistema e inicializar toda a estrutura de gamificação (trilhas, checkpoints, conquistas).

## Endpoint

```
POST /api/onboard
```

## Request

### Headers
```
Content-Type: application/json
```

### Body

```typescript
interface OnboardRequest {
  nome: string;           // Nome completo do produtor
  cpf: string;            // CPF (deve ser único)
  email: string;          // Email (deve ser único)
  telefone?: string;      // Telefone (opcional)
  tipoProdutor: "PF" | "PJ";  // Pessoa Física ou Jurídica
}
```

### Exemplo
```json
{
  "nome": "João Silva",
  "cpf": "123.456.789-00",
  "email": "joao@email.com",
  "telefone": "(11) 98765-4321",
  "tipoProdutor": "PF"
}
```

## Response

### Success (200)

```typescript
interface OnboardResponse {
  usuario: {
    id: string;
    nome: string;
    cpf: string;
    email: string;
    telefone: string | null;
    tipoProdutor: string;
    xpTotal: number;        // Sempre 0 no início
    nivel: number;          // Sempre 1 no início
    tituloAtual: string;    // "Iniciante"
    criadoEm: string;       // ISO timestamp
  };
}
```

### Exemplo
```json
{
  "usuario": {
    "id": "cm123456789abcdef",
    "nome": "João Silva",
    "cpf": "123.456.789-00",
    "email": "joao@email.com",
    "telefone": "(11) 98765-4321",
    "tipoProdutor": "PF",
    "xpTotal": 0,
    "nivel": 1,
    "tituloAtual": "Iniciante",
    "criadoEm": "2025-01-15T10:30:00.000Z"
  }
}
```

### Error (400)

Campos obrigatórios faltando:

```json
{
  "error": "Campos obrigatórios: nome, cpf, email, tipoProdutor"
}
```

### Error (409)

CPF ou email já cadastrado:

```json
{
  "error": "CPF ou email já cadastrado"
}
```

### Error (500)

Erro interno do servidor:

```json
{
  "error": "Erro ao criar usuário"
}
```

## Lógica de Negócio

### 1. Validação de Campos

```typescript
if (!nome || !cpf || !email || !tipoProdutor) {
  return NextResponse.json(
    { error: "Campos obrigatórios: nome, cpf, email, tipoProdutor" },
    { status: 400 }
  );
}
```

### 2. Verificação de Duplicidade

```typescript
const usuarioExistente = await prisma.usuario.findFirst({
  where: {
    OR: [{ cpf }, { email }],
  },
});

if (usuarioExistente) {
  return NextResponse.json(
    { error: "CPF ou email já cadastrado" },
    { status: 409 }
  );
}
```

### 3. Criação do Usuário

```typescript
const usuario = await prisma.usuario.create({
  data: {
    nome,
    cpf,
    email,
    telefone: telefone || null,
    tipoProdutor,
    xpTotal: 0,
    nivel: 1,
    tituloAtual: "Iniciante",
  },
});
```

### 4. Inicialização de Progresso

Automaticamente cria progresso para todas trilhas e checkpoints:

```typescript
await inicializarProgressoUsuario(usuario.id);
```

Esta função:
- Busca todas as trilhas ativas
- Para cada trilha:
  - Cria `ProgressoTrilha` com status "bloqueado" (exceto primeira)
  - Busca todos checkpoints da trilha
  - Para cada checkpoint:
    - Cria `ProgressoCheckpoint` com status "bloqueado"
    - Apenas o primeiro checkpoint da primeira trilha é "desbloqueado"

### 5. Estrutura Criada

Ao criar um usuário, o sistema automaticamente cria:

**1 Usuario**
- XP: 0
- Nível: 1
- Título: "Iniciante"

**N ProgressoTrilha** (uma para cada trilha)
- Status: "bloqueado" (exceto primeira: "desbloqueado")
- XP ganho: 0

**M ProgressoCheckpoint** (um para cada checkpoint de cada trilha)
- Status: "bloqueado" (exceto primeiro da primeira trilha: "desbloqueado")
- Tentativas: 0
- XP ganho: 0

## Exemplo de Uso

### JavaScript/TypeScript

```typescript
async function criarConta(dadosUsuario) {
  const response = await fetch('/api/onboard', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dadosUsuario),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error);
  }

  const data = await response.json();

  // Salvar ID do usuário
  localStorage.setItem('usuarioId', data.usuario.id);

  return data.usuario;
}

// Uso
try {
  const usuario = await criarConta({
    nome: "João Silva",
    cpf: "123.456.789-00",
    email: "joao@email.com",
    tipoProdutor: "PF"
  });

  console.log("Usuário criado:", usuario);
  // Redirecionar para dashboard
} catch (error) {
  console.error("Erro ao criar conta:", error.message);
}
```

### cURL

```bash
curl -X POST http://localhost:3000/api/onboard \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "cpf": "123.456.789-00",
    "email": "joao@email.com",
    "telefone": "(11) 98765-4321",
    "tipoProdutor": "PF"
  }'
```

## Dependências

### Prisma Models
- `Usuario`
- `ProgressoTrilha`
- `ProgressoCheckpoint`
- `Trilha`
- `Checkpoint`

### Funções Auxiliares
- `inicializarProgressoUsuario()` - `@/lib/gamification/progression`

## Performance

### Otimizações Possíveis
- [ ] Criar progressos em batch (createMany)
- [ ] Usar transação única para tudo
- [ ] Cache de trilhas/checkpoints ativos

### Tempo Médio
- ~500ms para criar usuário + todos progressos
- Depende do número de trilhas/checkpoints

## Segurança

### Validações Implementadas
- ✅ Campos obrigatórios
- ✅ CPF único
- ✅ Email único
- ✅ Tipo de produtor válido

### Validações Faltantes
- [ ] Formato de CPF válido
- [ ] Formato de email válido
- [ ] Sanitização de inputs
- [ ] Rate limiting
- [ ] CAPTCHA para prevenir bots

## Testing

### Casos de Teste

```typescript
describe('POST /api/onboard', () => {
  it('deve criar usuário com dados válidos', async () => {
    const response = await fetch('/api/onboard', {
      method: 'POST',
      body: JSON.stringify({
        nome: "Teste User",
        cpf: "111.111.111-11",
        email: "teste@email.com",
        tipoProdutor: "PF"
      })
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.usuario.nome).toBe("Teste User");
    expect(data.usuario.nivel).toBe(1);
  });

  it('deve retornar erro se CPF já existe', async () => {
    // Criar usuário primeiro
    await criarUsuario({ cpf: "222.222.222-22" });

    // Tentar criar novamente
    const response = await fetch('/api/onboard', {
      method: 'POST',
      body: JSON.stringify({
        nome: "Outro User",
        cpf: "222.222.222-22",
        email: "outro@email.com",
        tipoProdutor: "PF"
      })
    });

    expect(response.status).toBe(409);
  });

  it('deve retornar erro se campos obrigatórios faltam', async () => {
    const response = await fetch('/api/onboard', {
      method: 'POST',
      body: JSON.stringify({ nome: "Teste" }) // Faltam campos
    });

    expect(response.status).toBe(400);
  });
});
```

## Melhorias Futuras

- [ ] Adicionar validação de CPF com dígito verificador
- [ ] Validar formato de telefone
- [ ] Enviar email de boas-vindas
- [ ] Adicionar campo de senha (se autenticação for implementada)
- [ ] Permitir upload de foto de perfil
- [ ] Adicionar termos de uso e política de privacidade
- [ ] Log de auditoria para criação de usuários
- [ ] Webhook para integração com outros sistemas
