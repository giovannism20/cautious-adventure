# Página de Onboarding

**Arquivo**: `/src/app/onboard/page.tsx`

## Descrição

Página de cadastro inicial que coleta informações básicas do produtor rural e inicializa seu perfil no sistema.

## Funcionalidades

### Formulário de Cadastro

Coleta os seguintes campos:

#### Campos Obrigatórios (*)
- **Nome Completo**: Nome do produtor
- **CPF**: Documento de identificação
- **Email**: Contato eletrônico
- **Tipo de Produtor**: PF (Pessoa Física) ou PJ (Pessoa Jurídica)

#### Campos Opcionais
- **Telefone**: Número de contato

### Validação

```tsx
// Validação nativa HTML5
<input type="email" required />
<input type="text" required />
```

### Fluxo de Cadastro

```
1. Usuário preenche formulário
2. Clica em "Criar Conta e Começar"
3. POST /api/onboard
4. Sistema cria:
   - Usuário
   - Progressos de todas trilhas
   - Progressos de todos checkpoints
5. Salva usuarioId no localStorage
6. Redireciona para /dashboard
```

## Estado

### useState

```tsx
const [formData, setFormData] = useState({
  nome: "",
  cpf: "",
  email: "",
  telefone: "",
  tipoProdutor: "PF",
});
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
```

## API Integration

### Endpoint
```typescript
POST /api/onboard
Content-Type: application/json

{
  "nome": "João Silva",
  "cpf": "123.456.789-00",
  "email": "joao@email.com",
  "telefone": "(00) 00000-0000",
  "tipoProdutor": "PF"
}
```

### Resposta de Sucesso
```json
{
  "usuario": {
    "id": "uuid",
    "nome": "João Silva",
    "email": "joao@email.com",
    "nivel": 1,
    "xpTotal": 0
  }
}
```

### Tratamento de Erros
```tsx
try {
  // API call
} catch (err: any) {
  setError(err.message); // Exibe mensagem em vermelho
}
```

## Navegação

### Redirecionamento
```tsx
import { useRouter } from "next/navigation";
const router = useRouter();

// Após sucesso
router.push("/dashboard");
```

## Armazenamento Local

```tsx
localStorage.setItem("usuarioId", data.usuario.id);
```

## Estilo Visual

### Layout
- Centralizado vertical e horizontalmente
- Card branco com sombra (`shadow-2xl`)
- Gradiente de fundo (verde → azul → verde)
- Ícone do Agrinho (🌾) no topo

### Componentes
```tsx
// Card principal
<div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">

// Input
<input className="w-full px-4 py-2 border border-gray-300 rounded-lg
  focus:ring-2 focus:ring-green-500 focus:border-transparent" />

// Botão submit
<button className="w-full py-3 bg-green-600 text-white rounded-lg
  font-semibold hover:bg-green-700 transition-colors
  disabled:bg-gray-400 disabled:cursor-not-allowed" />
```

## Acessibilidade

- Labels associados aos inputs
- Campos required marcados com asterisco
- Estados de loading visíveis
- Mensagens de erro claras
- Desabilitação do botão durante envio

## Validações Implementadas

### Frontend
- Campos obrigatórios (HTML5 required)
- Tipo de email validado
- Feedback visual de erro

### Backend (via API)
- CPF único
- Email único
- Formato de dados

## Exemplo de Uso

```tsx
// Renderização automática na rota "/onboard"

// 1. Usuário acessa /onboard
// 2. Preenche formulário
// 3. Clica em "Criar Conta e Começar"
// 4. Sistema processa e redireciona para /dashboard
```

## Melhorias Futuras

- [ ] Formatação automática de CPF/telefone
- [ ] Validação de CPF no frontend
- [ ] Verificação se email já existe (tempo real)
- [ ] Adicionar CNPJ para PJ
- [ ] Confirmação de senha
- [ ] Checkbox de termos de uso
- [ ] Integração com auth providers (Google, etc)
